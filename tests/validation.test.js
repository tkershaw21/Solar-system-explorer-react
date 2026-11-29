import { describe, it, expect } from "vitest";
import { validateContact, validatePasswords, validateCatalog } from "../src/utils/validation";
import data from "../firebase/firebase-data.json";

describe("input and catalog validation", () => {
  it("rejects whitespace-only messages", () => {
    expect(() => validateContact({ name: "Test User", subject: "General question", message: " ".repeat(25) })).toThrow();
  });
  it("rejects subjects outside the allowed set", () => {
    expect(() => validateContact({ name: "Test User", subject: "Invalid", message: "An otherwise valid message here." })).toThrow();
  });
  it("rejects reuse of the current password", () => {
    expect(() => validatePasswords("Password123!", "Password123!", "Password123!")).toThrow(/different/);
  });
  it("accepts the same sixteen-world Project 5 catalog", () => {
    const catalog = validateCatalog(data.catalog);
    expect(Object.values(catalog.categories).flatMap(category => Object.values(category.objects))).toHaveLength(16);
  });
  it("reports missing catalog data", () => {
    expect(() => validateCatalog(null)).toThrow(/No catalog/);
  });
  it("rejects unsafe source links from database content", () => {
    const invalid = structuredClone(data.catalog);
    invalid.categories.planets.objects.earth.source = "javascript:alert(1)";
    expect(() => validateCatalog(invalid)).toThrow(/invalid/);
  });
});
