import type { Post } from "../../model/Posts"

type RecentPostsProps = {
  posts: Post[]
}

export const RecentPosts = ({ posts }: RecentPostsProps) => (
  <section className="recent-posts">
    <div className="section-heading">
      <h2>최근 글</h2>
      <span>{posts.length} POSTS</span>
    </div>

    <ol className="post-list">
      {posts.map((post, index) => (
        <li key={post.slug}>
          <a className="post-item" href={`/posts/${post.slug}`}>
            <div className="post-meta">
              <span>{index === 0 ? 'LATEST' : post.category}</span>
              <time dateTime={post.date}>{post.date}</time>
            </div>

            <h3>{post.title}</h3>
            <p>{post.description}</p>
          </a>
        </li>
      ))}
    </ol>
  </section>
)
