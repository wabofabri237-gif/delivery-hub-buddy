import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Real platform counts for admins only (caller-scoped client, admin RLS). */
export const getMarketplaceStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data: admin, error: roleError } = await supabase.rpc("has_role", {
      _user_id: userId,
      _role: "admin",
    });
    if (roleError || !admin) throw new Error("Accès refusé");
    const count = async (q: PromiseLike<{ count: number | null; error: unknown }>) => {
      const { count: c, error } = await q;
      if (error) throw new Error("Impossible de charger les statistiques");
      return c ?? 0;
    };
    const head = { count: "exact" as const, head: true };
    const [users, shops, activeShops, orders, pendingOrders, delivered] = await Promise.all([
      count(supabase.from("profiles").select("id", head)),
      count(supabase.from("shops").select("id", head)),
      count(supabase.from("shops").select("id", head).eq("is_active", true)),
      count(supabase.from("orders").select("id", head)),
      count(supabase.from("orders").select("id", head).eq("status", "en_attente")),
      count(supabase.from("orders").select("id", head).eq("status", "livree")),
    ]);
    return { users, shops, activeShops, orders, pendingOrders, delivered };
  });
