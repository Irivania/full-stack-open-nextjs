export type Blog = {
  id: number
  title: string
  author: string
  url: string
  likes: number
}

const blogs: Blog[] = [
  {
    id: 1,
    title: "React Server Components explained simply",
    author: "Matti Luukkainen",
    url: "https://example.com/rsc",
    likes: 12,
  },
  {
    id: 2,
    title: "App Router and Server Actions in Next.js",
    author: "Full Stack Open",
    url: "https://example.com/app-router",
    likes: 8,
  },
]

let nextId = 3

export const getBlogs = () => {
  return blogs
}

export const getBlogById = (id: number) => {
  return blogs.find((blog) => blog.id === id)
}

export const addBlog = (title: string, author: string, url: string) => {
  const newBlog: Blog = {
    id: nextId++,
    title,
    author,
    url,
    likes: 0,
  }
  blogs.push(newBlog)
}

export const incrementLikes = (id: number) => {
  const blog = blogs.find((b) => b.id === id)
  if (blog) {
    blog.likes += 1
  }
}