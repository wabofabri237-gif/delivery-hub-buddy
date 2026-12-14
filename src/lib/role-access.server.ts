import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { AppRole } from "./auth-rules";

export async function assertAppRole(
  supabase: Pick<SupabaseClient<Database>, "rpc">,
  userId: string,
  role: AppRole,
) {
  const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: role });
  if (error) throw new Error("Impossible de vérifier vos droits. Réessayez.");
  if (!data) throw new Error("Accès refusé : rôle non autorisé.");
}
