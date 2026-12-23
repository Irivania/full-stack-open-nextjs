import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { db } from "@/db"
import { blogs } from "@/db/schema"
import { getUserFromBearerToken } from "@/lib/api-auth"

export async function POST(request: Request) {
  const tokenUser = await getUserFromBearerToken(request)
  let userId = tokenUser?.id ?? null

  if (!userId) {
    const session = await auth()
    const sessionUserId = Number(session?.user?.id)
    if (session && Number.isInteger(sessionUserId) && sessionUserId > 0) {
      userId = sessionUserId
    }
  }

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  const title = typeof body?.title === "string" ? body.title.trim() : ""
  const author = typeof body?.author === "string" ? body.author.trim() : ""
  const url = typeof body?.url === "string" ? body.url.trim() : ""

  if (!title || !author || !url) {
    return NextResponse.json(
      { error: "title, author and url are required." },
      { status: 400 },
    )
  }

  const [created] = await db
    .insert(blogs)
    .values({
      title,
      author,
      url,
      likes: 0,
      userId,
    })
    .returning()

  return NextResponse.json(created, { status: 201 })
}
