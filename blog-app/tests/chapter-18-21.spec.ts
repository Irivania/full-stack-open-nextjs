import { expect, test } from "@playwright/test"
import {
  createBlog,
  createUser,
  loginUser,
  resetDatabase,
} from "./helpers"

test.beforeEach(async () => {
  await resetDatabase()
})

test("API token authenticates GET /api/me and missing tokens return 401", async ({
  page,
  request,
}) => {
  await createUser("testuser", "Test User", "testpass123")

  const unauthorizedResponse = await request.get("/api/me")
  expect(unauthorizedResponse.status()).toBe(401)

  await loginUser(page, "testuser", "testpass123")
  await page.goto("/me")
  await page.getByTestId("generate-token-button").click()

  const token = await page.getByTestId("api-token").textContent()
  expect(token).toBeTruthy()

  const authenticatedResponse = await request.get("/api/me", {
    headers: { Authorization: `Bearer ${token}` },
  })
  expect(authenticatedResponse.status()).toBe(200)
  await expect(authenticatedResponse).toBeOK()
  await expect(authenticatedResponse.json()).resolves.toMatchObject({
    username: "testuser",
    name: "Test User",
  })
})

test("new blogs enter the unread list and can be marked as read", async ({
  page,
}) => {
  await createUser("testuser", "Test User", "testpass123")
  await loginUser(page, "testuser", "testpass123")
  await createBlog(page, "My new blog", "Test Author", "http://testblog.com")

  await page.goto("/me")
  const unreadSection = page.getByTestId("unread-section")
  await expect(unreadSection).toContainText("My new blog")

  await page.getByRole("button", { name: "mark as read" }).click()
  await expect(page.getByTestId("no-unread-blogs")).toBeVisible()
  await expect(page.getByTestId("read-section")).toContainText("My new blog")
})
