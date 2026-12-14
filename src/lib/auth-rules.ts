export type AppRole = "admin" | "client" | "vendeur" | "livreur";

export function canAccessRole(roles: readonly AppRole[], required: AppRole): boolean {
  return roles.includes(required);
}

export function validateNewPassword(password: string, confirmation: string): string | null {
  if (password.length < 8 || password.length > 72)
    return "Le mot de passe doit contenir entre 8 et 72 caractères.";
  if (password !== confirmation) return "Les mots de passe ne correspondent pas.";
  return null;
}

export function isRecoveryHash(hash: string): boolean {
  return new URLSearchParams(hash.replace(/^#/, "")).get("type") === "recovery";
}
