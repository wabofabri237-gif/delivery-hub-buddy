import { test } from "node:test";
import assert from "node:assert/strict";
import { validateProductPhoto, photoMatchesType } from "./product-photo";

test("les photos JPG, PNG et WebP sont acceptées", () => {
  for (const type of ["image/jpeg", "image/png", "image/webp"])
    assert.doesNotThrow(() => validateProductPhoto({ size: 1024, type }));
});
test("les photos dépassant 10 Mo sont refusées", () => {
  assert.throws(() => validateProductPhoto({ size: 10 * 1024 * 1024 + 1, type: "image/jpeg" }));
});
test("les fichiers non photo sont refusés", () => {
  assert.throws(() => validateProductPhoto({ size: 1024, type: "image/svg+xml" }));
  assert.equal(photoMatchesType(new Uint8Array([60, 115, 99, 114]), "image/jpeg"), false);
  assert.equal(photoMatchesType(new Uint8Array([255, 216, 255]), "image/jpeg"), true);
});
