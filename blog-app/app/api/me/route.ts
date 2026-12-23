import { NextRequest, NextResponse } from "next/server"
import { getUserFromBearerToken } from "@/lib/api-auth"

export const GET = async (req: NextRequest) => {
  const user = await getUserFromBearerToken(req)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  return NextResponse.json({
    id: user.id,
    username: user.username,
    name: user.name,
  })
}
