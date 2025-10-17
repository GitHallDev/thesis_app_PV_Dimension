import { describe, it, expect } from "vitest";
import request from "supertest";
import { app } from "../server"; // Exporter ton app Express

describe("GET /", () => {
  it(" renvoie Sorry, cant find that", async () => {
    const res = await request(app).get("/");
    expect(res.status).toBe(404);
    expect(res.text).toContain('Sorry, cant find that');
  });
});
