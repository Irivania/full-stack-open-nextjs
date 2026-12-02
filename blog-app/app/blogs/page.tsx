import Link from "next/link"
import { getBlogs } from "../services/blogs"

const BlogsPage = () => {
  const blogs = [...getBlogs()].sort((a, b) => b.likes - a.likes)

  return (
    <div>
      <h2>Blogs</h2>
      <ul>
        {blogs.map((blog) => (
          <li key={blog.id}>
            <Link href={`/blogs/${blog.id}`}>
              <strong>{blog.title}</strong>
            </Link>{" "}
            by {blog.author} — <a href={blog.url}>{blog.url}</a> ({blog.likes}{" "}
            likes)
          </li>
        ))}
      </ul>
    </div>
  )
}

export default BlogsPage