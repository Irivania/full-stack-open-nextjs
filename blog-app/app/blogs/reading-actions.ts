"use server"

import { revalidatePath } from "next/cache"
import { auth } from "@/auth"
import {
  addToReadingList,
  markReadingListItemAsRead,
  removeFromReadingList,
} from "@/lib/reading-list"

async function getAuthenticatedUserId(): Promise<number | null> {
  const session = await auth()
  const userId = Number(session?.user?.id)
  if (!session || !Number.isInteger(userId) || userId <= 0) {
    return null
  }
  return userId
}

export async function toggleReadingListAction(
  blogId: number,
  isSaved: boolean,
): Promise<void> {
  const userId = await getAuthenticatedUserId()
  if (!userId || !Number.isInteger(blogId) || blogId <= 0) {
    return
  }

  if (isSaved) {
    await removeFromReadingList(userId, blogId)
  } else {
    await addToReadingList(userId, blogId)
  }

  revalidatePath("/blogs")
  revalidatePath(`/blogs/${blogId}`)
  revalidatePath("/me")
}

export async function markReadingListItemAsReadAction(
  blogId: number,
): Promise<void> {
  const userId = await getAuthenticatedUserId()
  if (!userId || !Number.isInteger(blogId) || blogId <= 0) {
    return
  }

  await markReadingListItemAsRead(userId, blogId)
  revalidatePath("/me")
}
