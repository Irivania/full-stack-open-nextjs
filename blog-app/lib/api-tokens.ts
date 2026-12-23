import crypto from "node:crypto"

const TOKEN_PREFIX = "blg_"

export function generateRawApiToken(): string {
  const randomPart = crypto.randomBytes(32).toString("base64url")
  return `${TOKEN_PREFIX}${randomPart}`
}

export function hashApiToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex")
}