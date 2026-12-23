import { NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { db } from "@/db"
import { users } from "@/db/schema"

export const POST = async (req: NextRequest) => {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "This endpoint is not available in production" },
      { status: 403 },
    )
  }

  const body = await req.json()
  const username = typeof body?.username === "string" ? body.username.trim() : ""
  const name = typeof body?.name === "string" ? body.name.trim() : ""
  const password = typeof body?.password === "string" ? body.password : ""

  if (!username || !name || !password) {
    return NextResponse.json(
      { error: "username, name, and password are required" },
      { status: 400 },
    )
  }

  const passwordHash = await bcrypt.hash(password, 10)

  const [created] = await db
    .insert(users)
    .values({ username, name, passwordHash })
    .returning({
      id: users.id,
      username: users.username,
      name: users.name,
    })

  return NextResponse.json(created, { status: 201 })
}