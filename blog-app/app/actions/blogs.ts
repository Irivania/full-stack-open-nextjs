"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { auth } from "@/auth"
import { addBlog, incrementLikes } from "../services/blogs"

export type BlogFormState = {
  errors?: {
    title?: string
    author?: string
    url?: string
    form?: string
  }
  values?: {
    title: string
    author: string
    url: string
  }
  success?: boolean
}

export const createBlog = async (
  _prevState: BlogFormState,
  formData: FormData,
): Promise<BlogFormState> => {
  const session = await auth()
  if (!session) {
    redirect("/login")
  }

  const title = ((formData.get("title") as string) ?? "").trim()
  const author = ((formData.get("author") as string) ?? "").trim()
  const url = ((formData.get("url") as string) ?? "").trim()

  const errors: BlogFormState["errors"] = {}

  if (!title || title.length < 5) {
    errors.title = "Title must be at least 5 characters long"
  }
  if (!author || author.length < 5) {
    errors.author = "Author must be at least 5 characters long"
  }
  if (!url || url.length < 5) {
    errors.url = "URL must be at least 5 characters long"
  }

  if (Object.keys(errors).length > 0) {
    return {
      errors,
      values: { title, author, url },
      success: false,
    }
  }

  await addBlog(title, author, url)

  revalidatePath("/blogs")

  return {
    errors: {},
    values: { title: "", author: "", url: "" },
    success: true,
  }
}

export const likeBlog = async (formData: FormData) => {
  const id = Number(formData.get("id"))

  await incrementLikes(id)

  revalidatePath(`/blogs/${id}`)
  revalidatePath("/blogs")
}