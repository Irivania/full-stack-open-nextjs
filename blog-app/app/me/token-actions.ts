"use server"

import { revalidatePath } from "next/cache"
import { and, desc, eq, isNull } from "drizzle-orm"
import { auth } from "@/auth"
import { db } from "@/db"
import { apiTokens } from "@/db/schema"
import { generateRawApiToken, hashApiToken } from "@/lib/api-tokens"

export type TokenActionState = {
  error?: string
  rawToken?: string
}

async function getAuthenticatedUserId(): Promise<number | null> {
  const session = await auth()
  const userId = Number(session?.user?.id)
  if (!session || !Number.isInteger(userId) || userId <= 0) {
    return null
  }
  return userId
}

export async function createApiTokenAction(
  _prevState: TokenActionState,
  formData: FormData,
): Promise<TokenActionState> {
  const userId = await getAuthenticatedUserId()
  if (!userId) {
    return { error: "Unauthorized." }
  }

  const name = String(formData.get("name") ?? "").trim()
  if (name.length < 2 || name.length > 60) {
    return { error: "Token name must be between 2 and 60 characters." }
  }

  const rawToken = generateRawApiToken()
  const tokenHash = hashApiToken(rawToken)

  await db.insert(apiTokens).values({
    userId,
    name,
    tokenHash,
  })

  revalidatePath("/me")

  return { rawToken }
}

export async function revokeApiTokenAction(tokenId: number): Promise<void> {
  const userId = await getAuthenticatedUserId()
  if (!userId || !Number.isInteger(tokenId) || tokenId <= 0) {
    return
  }

  await db
    .update(apiTokens)
    .set({ revokedAt: new Date() })
    .where(
      and(
        eq(apiTokens.id, tokenId),
        eq(apiTokens.userId, userId),
        isNull(apiTokens.revokedAt),
      ),
    )

  revalidatePath("/me")
}

export async function listUserApiTokens(userId: number) {
  return db
    .select({
      id: apiTokens.id,
      name: apiTokens.name,
      createdAt: apiTokens.createdAt,
      lastUsedAt: apiTokens.lastUsedAt,
      revokedAt: apiTokens.revokedAt,
    })
    .from(apiTokens)
    .where(eq(apiTokens.userId, userId))
    .orderBy(desc(apiTokens.createdAt))
}