import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { canAccessRole, isRecoveryHash, validateNewPassword, type AppRole } from "./auth-rules";

describe("Accès aux espaces", () => {
  for (const required of ["client", "vendeur", "livreur", "admin"] as const) {
    test(`${required} exige son rôle enregistré, sans héritage des autres rôles`, () => {
      for (const role of ["client", "vendeur", "livreur", "admin"] as AppRole[]) {
        assert.equal(canAccessRole([role], required), role === required);
      }
      assert.equal(canAccessRole([], required), false);
    });
  }
  test("un lien de récupération ne peut pas être remplacé par une connexion normale", () => {
    assert.equal(isRecoveryHash("#type=recovery&access_token=example"), true);
    assert.equal(isRecoveryHash("#type=signup"), false);
    assert.equal(isRecoveryHash(""), false);
  });
  test("le nouveau mot de passe respecte la longueur et sa confirmation", () => {
    assert.equal(validateNewPassword("12345678", "12345678"), null);
    assert.ok(validateNewPassword("1234567", "1234567"));
    assert.ok(validateNewPassword("12345678", "87654321"));
    assert.ok(validateNewPassword("a".repeat(73), "a".repeat(73)));
  });
});
