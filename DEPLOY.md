# Docker 배포

두 이미지는 각각 서버와 웹 서브모듈에서 빌드한다. 웹 컨테이너의 Nginx가 정적 파일을 제공하고 HTML 요청을 내부 Node 렌더러로 전달한다. 같은 출처의 `/api/` 요청을 Docker 네트워크의 `blog-server:8080`으로 전달한다. PostgreSQL은 서버에 이미 실행 중인 컨테이너를 사용한다.

## P0 · 첫 공개 글 발행 전 검색 노출 점검

- 서버와 웹을 함께 갱신한다. 서버가 상세 응답에 `indexable: true`를 내려준 공개 글만 색인을 허용한다. 이전 서버와 조합하면 모든 글이 검색에서 제외된다.
- 웹의 `BLOG_SITE_URL`에는 경로 없이 실제 대표 HTTPS 주소를 지정한다. 기본값은 `https://blog.me-rojojun.dev`다. DNS와 인증서를 확인하고 다른 도메인은 대표 주소로 리다이렉트한다.
- 관리자 설정에 사이트 이름, 작성자 이름, 홈 설명을 입력한다. 발행 시 공개 범위를 전체 공개로 선택한다. 부제는 검색 설명으로, 커버는 공유 이미지로 사용한다. 부제를 비우면 본문 앞부분을 사용한다.
- 홈과 소개, 공개 글은 요청마다 서버에서 HTML을 만든다. 발행과 삭제는 다음 사이트맵 요청에 반영된다. 링크 전용 글은 주소로 열리지만 사이트맵에 포함되지 않으며 `X-Robots-Tag: noindex`를 반환한다. 관리자와 검색·필터 페이지도 색인에서 제외한다.
- 배포 후 아래 명령의 주소와 글 경로를 실제 값으로 바꿔 확인한다. 공개 글에는 제목, 본문, canonical, og:image(커버 설정 시), BlogPosting이 있어야 하며 noindex가 없어야 한다. 상세 요청은 조회수에 포함된다.

```sh
curl -fsS https://blog.me-rojojun.dev/robots.txt
curl -fsS https://blog.me-rojojun.dev/sitemap.xml
curl -i https://blog.me-rojojun.dev/posts/small-blog
```

[Google Search Console](https://search.google.com/search-console/)과 [네이버 서치어드바이저](https://searchadvisor.naver.com/)에서 도메인 소유를 확인하고 `/sitemap.xml`을 제출한다. [Bing Webmaster Tools](https://www.bing.com/webmasters/)에도 같은 방식으로 등록한다. 네이버에는 `/rss.xml`도 제출한다. HTML 태그 방식의 소유확인 값은 웹 컨테이너의 `BLOG_GOOGLE_VERIFICATION`, `BLOG_NAVER_VERIFICATION`, `BLOG_BING_VERIFICATION`에 `content` 값만 넣는다. GA4는 `BLOG_GA_ID`에 측정 ID(`G-...`)를 넣으면 공개 페이지에만 적용된다. 첫 글 URL로 수집 및 색인 상태를 확인한다. 실제 검색 반영 시점은 검색엔진이 결정한다.

로컬에서는 `cd web && npm run test:seo`로 빌드와 모의 API 기반 HTTP 검사를 실행한다. Vite 개발 서버와 정적 미리보기에는 배포용 서버 렌더링이 적용되지 않는다.

## 1. 이미지 준비

상위 저장소에서 실행한다. 서브모듈을 포함해 체크아웃한 상태여야 한다.

```sh
docker build -t hojun-blog-server:v1 ./server
docker build -t hojun-blog-web:v1 ./web
```

## 2. 기존 PostgreSQL 연결

기존 DB 컨테이너 이름을 확인한다. 아래 예시는 전용 네트워크를 처음 만드는 경우다. 기존 사용자 정의 네트워크를 사용한다면 아래 생성과 연결을 생략하고 실행 명령의 네트워크와 JDBC 호스트명을 맞춘다.

```sh
docker network create blog-net
docker network connect --alias blog-db blog-net YOUR_POSTGRES_CONTAINER
```

기존 데이터베이스 안에 블로그 전용 스키마를 사용한다. 컨테이너 기본값은 `blog`다. DB와 로그인 역할은 이미 있어야 한다. 역할에 해당 DB의 CREATE 권한이 있으면 Flyway가 첫 실행 시 스키마를 만든다. 권한이 없다면 DB 관리자가 대상 DB에서 한 번만 아래 SQL을 실행한다. `blog_app`은 실제 앱 계정명으로 바꾼다.

```sql
CREATE SCHEMA IF NOT EXISTS blog AUTHORIZATION blog_app;
```

기존 스키마라면 앱 계정의 소유권 또는 USAGE 및 CREATE 권한도 확인한다. 전용 빈 스키마에서 시작하는 것이 기준이다. `BLOG_DB_SCHEMA`가 Flyway와 Hikari의 기본 스키마를 함께 결정한다. JDBC URL에는 별도 currentSchema를 지정하지 않는다.

## 3. 호스트 파일 준비

아래 명령은 Linux 서버의 rojojun 계정으로 실행한다. 이미지 기본 실행 UID/GID는 10001이지만, 아래 실행 예시는 호스트 디렉터리 소유자의 UID/GID로 실행한다.

```sh
mkdir -p /home/rojojun/blog/static /home/rojojun/blog/config
cd /home/rojojun/blog
umask 077
touch server.env
chmod 600 server.env
```

`/home/rojojun/blog/server.env`에 아래 항목을 실제 값으로 작성한다. Docker의 `--env-file` 형식이므로 값에 따옴표를 붙이지 않는다. 이 파일을 저장소에 넣지 않는다.

```dotenv
BLOG_DB_URL=jdbc:postgresql://blog-db:5432/YOUR_EXISTING_DATABASE
BLOG_DB_USER=blog_app
BLOG_DB_PASSWORD=REPLACE_WITH_DATABASE_PASSWORD
BLOG_DB_SCHEMA=blog
BLOG_ADMIN_EMAIL=REPLACE_WITH_ADMIN_EMAIL
BLOG_ADMIN_PASSWORD_HASH=REPLACE_WITH_BCRYPT_HASH
BLOG_AUTH_SIGNING_KEY=REPLACE_WITH_BASE64_KEY
BLOG_CLAP_COOKIE_SECURE=true
```

운영 비밀번호 해시는 `htpasswd -nBC 12 admin` 결과에서 `admin:` 뒤의 부분을 사용한다. 서명 키는 `openssl rand -base64 32`로 한 번 생성하고 보관한다. 로컬 테스트 계정은 운영에 사용하지 않는다.

| 호스트 | 컨테이너 | 용도 |
| --- | --- | --- |
| `/home/rojojun/blog/static` | `/app/static` | 커버, 본문, 로고, 프로필 이미지 |
| `/home/rojojun/blog/config` | `/app/config` | `profile.json`, `skills.json` |

프로필은 설정을 처음 저장할 때 생성된다. 파일을 원자적으로 교체하므로 디렉터리 전체를 마운트한다. 이미지는 기존 `/api/v1/media/{key}` 경로로 제공한다. 기존 데이터를 옮길 때는 이미지 파일명과 JSON을 그대로 유지하고, DB와 두 디렉터리를 함께 백업한다.

### 스킬 도감

`/admin/skills`에서 항목을 편집하고 **전체 저장**을 누르면 `/app/config/skills.json`이 생성된다. 기존에 호스트의 `/home/rojojun/blog/secrets`를 `/app/config`에 연결했다면 그 디렉터리에 저장된다. 마운트를 변경할 필요는 없다. 컨테이너 밖에서 Spring Boot를 실행할 때는 기본값이 `./data/skills.json`이고, `BLOG_SKILLS_FILE`로 변경할 수 있다.

파일이 없을 때만 서버에 포함된 초기 기술 15개가 표시된다. 빈 목록을 저장하면 공개 페이지에서 도감이 사라진다. 공개 조회는 `GET /api/v1/skills`, 인증이 필요한 전체 조회 및 교체는 `GET /api/v1/admin/skills`, `PUT /api/v1/admin/skills`를 사용한다. 관리자 화면은 저장할 때 목록 전체를 교체하므로 여러 탭에서 동시에 편집하지 않는다.

## 4. 실행

```sh
docker run -d --name blog-server --network blog-net --restart unless-stopped \
  --env-file /home/rojojun/blog/server.env \
  --user "$(id -u):$(id -g)" \
  --mount type=bind,src=/home/rojojun/blog/static,dst=/app/static \
  --mount type=bind,src=/home/rojojun/blog/config,dst=/app/config \
  hojun-blog-server:v1

docker run -d --name blog-web --network blog-net --restart unless-stopped \
  -e BLOG_SITE_URL=https://blog.me-rojojun.dev \
  -p 127.0.0.1:8088:80 hojun-blog-web:v1
```

호스트의 HTTPS 리버스 프록시가 도메인 전체를 `http://127.0.0.1:8088`로 전달하도록 설정한다. 업로드를 위해 외부 프록시 요청 본문 제한은 최소 11MB로 설정한다. HTTPS 프록시도 컨테이너라면 동일 네트워크에서 `http://blog-web:80`으로 연결할 수 있다.

## 5. 확인과 후속 변경

```sh
docker logs --tail 100 blog-server
curl -fsS http://127.0.0.1:8088/api/v1/posts
curl -fsS http://127.0.0.1:8088/admin
```

`/admin`에서 로그인하고 블로그 설정을 저장한다. 실제 운영 도메인에서 이미지 표시와 글 상세 새로고침을 확인한다. 서버 재시작 후에는 메모리 인증 세션이 사라져 다시 로그인해야 한다.

초기 DDL은 `server/src/main/resources/db/migration/V1__init.sql`에서 관리한다. 적용된 파일은 수정하지 않고 변경 사항마다 `V2__설명.sql`처럼 다음 버전을 추가한다. Hibernate는 구조를 검증한다.

### 기존 schema.sql로 이미 테이블을 만든 경우

기존 데이터가 들어 있는 스키마에는 자동 baseline을 켜지 않았다. 백업 후 실제 스키마가 V1과 일치하고 다른 서비스 테이블이 없는지 확인한다. 일치하는 경우에만 기존 스키마를 지정한 뒤 최초 한 번 `SPRING_FLYWAY_BASELINE_ON_MIGRATE=true`와 `SPRING_FLYWAY_BASELINE_VERSION=1`을 추가하여 실행한다. 성공 후 두 변수를 빼고 재기동한다. 구조가 다르면 먼저 전용 스키마로 데이터를 이전하거나 차이를 정리한다. 새 빈 스키마에는 이 옵션이 필요 없다.
