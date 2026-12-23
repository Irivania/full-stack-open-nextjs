import { eq, sql } from "drizzle-orm"
import { db } from "../../db"
import { blogs as blogsTable } from "../../db/schema"

export type Blog = {
  id: number
  title: string
  author: string
  url: string
  likes: number
  userId: number
}

export const getBlogs = async (): Promise<Blog[]> => {
  return db.query.blogs.findMany()
}

export const getBlogById = async (id: number): Promise<Blog | undefined> => {
  return db.query.blogs.findFirst({
    where: eq(blogsTable.id, id),
  })
}

export const addBlog = async (
  title: string,
  author: string,
  url: string,
  userId?: number
) => {
  let resolvedUserId = userId

  if (!resolvedUserId) {
    const firstUser = await db.query.users.findFirst()
    if (!firstUser) {
      throw new Error("Nenhum usuário encontrado na tabela users para vincular o blog.")
    }
    resolvedUserId = firstUser.id
  }

  const [blog] = await db
    .insert(blogsTable)
    .values({
      title,
      author,
      url,
      userId: resolvedUserId,
    })
    .returning({ id: blogsTable.id })

  return blog
}

export const incrementLikes = async (id: number) => {
  await db
    .update(blogsTable)
    .set({
      likes: sql`${blogsTable.likes} + 1`,
    })
    .where(eq(blogsTable.id, id))
}