import { test, expect } from "@playwright/test";

const API_URL = "http://localhost:7000/api"; // assuming backend runs on 7000

test("should fetch hotels with cursor-based pagination", async ({ request }) => {
  const response = await request.get(`${API_URL}/hotels?limit=5`);
  expect(response.ok()).toBeTruthy();

  const data = await response.json();
  expect(data).toHaveProperty("hotels");
  expect(data).toHaveProperty("hasMore");
  expect(data).toHaveProperty("nextCursor");
  expect(Array.isArray(data.hotels)).toBe(true);
  expect(typeof data.hasMore).toBe("boolean");

  if (data.hasMore) {
    expect(data.nextCursor).not.toBeNull();
    const nextResponse = await request.get(`${API_URL}/hotels?limit=5&cursor=${data.nextCursor}`);
    expect(nextResponse.ok()).toBeTruthy();

    const nextData = await nextResponse.json();
    expect(nextData.hotels.length).toBeLessThanOrEqual(5);
    expect(nextData).toHaveProperty("hasMore");
    expect(nextData).toHaveProperty("nextCursor");
  } else {
    expect(data.nextCursor).toBeNull();
  }
});

test("should handle invalid cursor", async ({ request }) => {
  const response = await request.get(`${API_URL}/hotels?cursor=invalid-date`);
  expect(response.status()).toBe(500); // or whatever error code the backend returns
});

test("should respect limit parameter", async ({ request }) => {
  const response = await request.get(`${API_URL}/hotels?limit=3`);
  expect(response.ok()).toBeTruthy();

  const data = await response.json();
  expect(data.hotels.length).toBeLessThanOrEqual(3);
});