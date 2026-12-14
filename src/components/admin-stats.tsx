import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getMarketplaceStats } from "@/lib/admin-stats.functions";

export function AdminStats() {
  const fetchStats = useServerFn(getMarketplaceStats);
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-marketplace-stats"],
    queryFn: () => fetchStats(),
    refetchInterval: 60000,
  });
  if (error) return <p className="text-sm text-destructive">Statistiques indisponibles.</p>;
  const items = [
    ["Boutiques", data?.shops],
    ["Boutiques actives", data?.activeShops],
    ["Commandes", data?.orders],
    ["En attente", data?.pendingOrders],
    ["Livrées", data?.delivered],
  ] as const;
  return (
    <section
      aria-label="Statistiques"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
    >
      {items.map(([label, value]) => (
        <div key={label} className="rounded-lg border bg-card p-4">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-bold">{isLoading ? "…" : value}</p>
        </div>
      ))}
    </section>
  );
}
