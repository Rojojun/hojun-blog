import { useEffect, useState } from "react";
import { RecentPosts } from "../components/posts/RecentPosts";
import type { Post } from '../model/Posts'
import { getPosts } from "../api/posts";

export const HomePage = () => {
  const [posts, setPosts] = useState<Post[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getPosts()
      .then((data) => {
        setPosts(data)
        setError(null)
      })
      .catch(() => setError('글을 불러오지 못했습니다.'))
      .finally(() => setIsLoading(false))
  }, [])

  return (
    <main className="home">
      <section className="intro">
        <h1>기록과 탐구</h1>
        <p className="intro-description">
          개발하며 마주친 문제와 배운 내용을 기록합니다.
          다양한 개발 기술에 관해서 씁니다.
        </p>
      </section>
      {isLoading && <p>글을 불러오는 중입니다.</p>}
      {error && <p role="alert">{error}</p>}
      {!isLoading && !error && (
        <RecentPosts posts={posts} />
      )}
    </main>
  )
}

