# Hojun Blog

개인 블로그의 화면과 서버를 모아 두는 저장소입니다.

| 경로 | 저장소 | 내용 |
| --- | --- | --- |
| `web/` | [hojun-blog-web](https://github.com/Rojojun/hojun-blog-web) | React, TypeScript, Vite 화면과 기존 커밋 이력 |
| `server/` | [hojun-blog-server](https://github.com/Rojojun/hojun-blog-server) | Kotlin, Spring 서버 작업 스냅샷, API 명세와 [2026 작업 기록](https://github.com/Rojojun/hojun-blog-server/blob/main/docs/WORK-HISTORY.md) |

```sh
git clone --recurse-submodules https://github.com/Rojojun/hojun-blog.git
```

이미 clone한 폴더에서는 `git submodule update --init --recursive`로 두 프로젝트를 내려받을 수 있습니다.
