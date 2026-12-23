import { and, desc, eq } from "drizzle-orm"
import { db } from "@/db"
import { blogs, readingList } from "@/db/schema"

export async function listUserReadingList(userId: number) {
  return db
    .select({
      id: blogs.id,
      title: blogs.title,
      author: blogs.author,
      url: blogs.url,
      likes: blogs.likes,
      isRead: readingList.isRead,
    })
    .from(readingList)
    .innerJoin(blogs, eq(readingList.blogId, blogs.id))
    .where(eq(readingList.userId, userId))
    .orderBy(desc(readingList.blogId))
}

export async function isBlogInReadingList(
  userId: number,
  blogId: number,
): Promise<boolean> {
  const [row] = await db
    .select({ blogId: readingList.blogId })
    .from(readingList)
    .where(and(eq(readingList.userId, userId), eq(readingList.blogId, blogId)))

  return Boolean(row)
}

export async function addToReadingList(userId: number, blogId: number) {
  await db
    .insert(readingList)
    .values({ userId, blogId })
    .onConflictDoNothing()
}

export async function removeFromReadingList(userId: number, blogId: number) {
  await db
    .delete(readingList)
    .where(and(eq(readingList.userId, userId), eq(readingList.blogId, blogId)))
}

export async function markReadingListItemAsRead(
  userId: number,
  blogId: number,
) {
  await db
    .update(readingList)
    .set({ isRead: true })
    .where(and(eq(readingList.userId, userId), eq(readingList.blogId, blogId)))
}
