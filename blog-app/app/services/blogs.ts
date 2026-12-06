import { eq, sql } from "drizzle-orm"
import { db } from "../../db"
import { blogs as blogsTable } from "../../db/schema"

export type Blog = {
  id: number
  title: string
  author: string
  url: string
  likes: number
}

export const getBlogs = async (): Promise<Blog[]> => {
  return db.query.blogs.findMany()
}

export const getBlogById = async (id: number): Promise<Blog | undefined> => {
  return db.query.blogs.findFirst({
    where: eq(blogsTable.id, id),
  })
}

export const addBlog = async (title: string, author: string, url: string) => {
  await db.insert(blogsTable).values({
    title,
    author,
    url,
  })
}

export const incrementLikes = async (id: number) => {
  await db
    .update(blogsTable)
    .set({
      likes: sql`${blogsTable.likes} + 1`,
    })
    .where(eq(blogsTable.id, id))
}