import { describe, expect, it } from "vitest";
import { requestInputSchema } from "./request-schema";

describe("requestInputSchema", () => {
  const valid = {
    polygonCode: "P01",
    unitCode: "U001",
    category: "PUBLIC_SPACE",
    description: "Reparación de luminarias en el parque comunitario."
  };

  it("accepts a valid non-personal community request", () => {
    expect(requestInputSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects unexpected fields", () => {
    expect(requestInputSchema.safeParse({ ...valid, phone: "5551234567" }).success).toBe(false);
  });

  it("rejects descriptions that are too short", () => {
    expect(requestInputSchema.safeParse({ ...valid, description: "Hola" }).success).toBe(false);
  });

  it("rejects malformed territory codes", () => {
    expect(requestInputSchema.safeParse({ ...valid, unitCode: "U 001" }).success).toBe(false);
  });
});
