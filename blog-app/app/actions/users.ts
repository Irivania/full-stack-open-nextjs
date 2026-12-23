"use server"

import { redirect } from "next/navigation"
import { eq } from "drizzle-orm"
import bcrypt from "bcryptjs"
import { db } from "@/db"
import { users } from "@/db/schema"

export type RegisterFormState = {
  error?: string
  errorField?: "username" | "passwordConfirm"
  values?: {
    username: string
    name: string
  }
}

function getPgErrorCode(err: unknown): string | undefined {
  if (!err || typeof err !== "object") return undefined
  const record = err as { code?: string; cause?: { code?: string } }
  return record.code ?? record.cause?.code
}

export const registerUser = async (
  _prevState: RegisterFormState,
  formData: FormData,
): Promise<RegisterFormState> => {
  const username = ((formData.get("username") as string) ?? "").trim()
  const name = ((formData.get("name") as string) ?? "").trim()
  const password = (formData.get("password") as string) ?? ""
  const confirmPassword = (formData.get("confirmPassword") as string) ?? ""

  if (username.length < 4) {
    return {
      error: "Username must be at least 4 characters long",
      errorField: "username",
      values: { username, name },
    }
  }

  if (!name) {
    return {
      error: "Name is required",
      values: { username, name },
    }
  }

  if (password.length < 4) {
    return {
      error: "Password must be at least 4 characters long",
      values: { username, name },
    }
  }

  if (password !== confirmPassword) {
    return {
      error: "Passwords do not match",
      errorField: "passwordConfirm",
      values: { username, name },
    }
  }

  const existing = await db.query.users.findFirst({
    where: eq(users.username, username),
  })

  if (existing) {
    return {
      error: "Username already exists",
      values: { username, name },
    }
  }

  const passwordHash = await bcrypt.hash(password, 10)

  try {
    await db.insert(users).values({ username, name, passwordHash })
  } catch (err) {
    if (getPgErrorCode(err) === "23505") {
      return {
        error: "Username already exists",
        values: { username, name },
      }
    }
    throw err
  }

  redirect("/login")
}