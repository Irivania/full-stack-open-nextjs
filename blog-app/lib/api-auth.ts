import { and, eq, isNull } from "drizzle-orm"
import { db } from "@/db"
import { apiTokens, users } from "@/db/schema"
import { hashApiToken } from "./api-tokens"

export type AuthenticatedApiUser = {
  id: number
  username: string
  name: string
  tokenId: number
}

export async function getUserFromBearerToken(
  request: Request,
): Promise<AuthenticatedApiUser | null> {
  const authHeader = request.headers.get("authorization")
  if (!authHeader) {
    return null
  }

  const [scheme, rawToken] = authHeader.split(" ")
  if (scheme?.toLowerCase() !== "bearer" || !rawToken?.trim()) {
    return null
  }

  const tokenHash = hashApiToken(rawToken.trim())

  const [record] = await db
    .select({
      tokenId: apiTokens.id,
      userId: users.id,
      username: users.username,
      name: users.name,
    })
    .from(apiTokens)
    .innerJoin(users, eq(apiTokens.userId, users.id))
    .where(and(eq(apiTokens.tokenHash, tokenHash), isNull(apiTokens.revokedAt)))

  if (!record) {
    return null
  }

  await db
    .update(apiTokens)
    .set({ lastUsedAt: new Date() })
    .where(eq(apiTokens.id, record.tokenId))

  return {
    id: record.userId,
    username: record.username,
    name: record.name,
    tokenId: record.tokenId,
  }
}
