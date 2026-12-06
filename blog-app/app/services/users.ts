import { eq } from "drizzle-orm"
import { db } from "../../db"
import { users as usersTable } from "../../db/schema"

export const getUsers = async () => {
  return db.query.users.findMany({
    with: {
      blogs: true,
    },
  })
}

export const getUserByUsername = async (username: string) => {
  return db.query.users.findFirst({
    where: eq(usersTable.username, username),
    with: {
      blogs: true,
    },
  })
}