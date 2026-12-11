import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { LayoutGrid, PackageSearch, Search } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { SiteFooter } from "@/components/site-footer";
import { SpaceNav } from "@/components/space-nav";
import { Button } from "@/components/ui/button";
import { listPublicCatalog } from "@/lib/vendor.functions";
import { runWebMCPTool } from "@/lib/webmcp-telemetry";
import { useWebMCP } from "use-webmcp-tool";

type ProductSearch = { q?: string; categorie?: string };

export const Route = createFileRoute("/produits")({
  validateSearch: (search: Record<string, unknown>): ProductSearch => ({
    ...(typeof search["q"] === "string" && search["q"] ? { q: search["q"] } : {}),
    ...(typeof search["categorie"] === "string" && search["categorie"]
      ? { categorie: search["categorie"] }
      : {}),
  }),
  loader: () => listPublicCatalog(),
  head: () => ({
    meta: [
      { title: "Produits publiés — Shop Crew Hub" },
      {
        name: "description",
        content:
          "Parcourez les produits publiés par les boutiques actives de Shop Crew Hub et ajoutez vos articles au panier.",
      },
      { property: "og:title", content: "Produits publiés — Shop Crew Hub" },
      {
        property: "og:description",
        content: "Tous les articles actuellement disponibles sur Shop Crew Hub.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  errorComponent: () => (
    <div className="min-h-screen">
      <SpaceNav />
      <main className="mx-auto max-w-6xl px-4 py-12">
        <h1 className="text-3xl font-bold">Produits publiés</h1>
        <p className="panel mt-6 p-5 text-sm text-muted-foreground">
          Impossible de charger les produits pour le moment.
        </p>
      </main>
    </div>
  ),
  component: ProductsPage,
});

function ProductsPage() {
  const { products, categories } = Route.useLoaderData();
  const search = Route.useSearch();
  const [query, setQuery] = useState(search.q ?? "");
  const [category, setCategory] = useState(search.categorie ?? "Tout");

  useEffect(() => setQuery(search.q ?? ""), [search.q]);
  useEffect(() => setCategory(search.categorie ?? "Tout"), [search.categorie]);

  const visible = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("fr");
    return products.filter(
      (product) =>
        (category === "Tout" || product.category === category) &&
        (!normalizedQuery ||
          `${product.name} ${product.shop_name}`
            .toLocaleLowerCase("fr")
            .includes(normalizedQuery)),
    );
  }, [products, category, query]);

  useWebMCP({
    name: "read_products_page",
    description:
      "Lire les produits actuellement visibles sur la page Produits, avec la recherche et le filtre actifs.",
    annotations: { readOnlyHint: true, untrustedContentHint: true },
    execute: () =>
      runWebMCPTool("read_products_page", () =>
        visible.length
          ? visible
              .map(
                (product) =>
                  `${product.id}: ${product.name} — ${product.price} FCFA — ${product.shop_name} — ${product.stock} en stock`,
              )
              .join("\n")
          : "Aucun produit dans la vue affichée.",
      ),
  });

  return (
    <div className="min-h-screen">
      <SpaceNav />
      <main className="mx-auto max-w-6xl px-4 pb-24 pt-8 sm:pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase text-primary">Le marché près de chez vous</p>
            <h1 className="text-3xl font-bold">Produits publiés</h1>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              Découvrez les articles publiés par les boutiques actives, puis ouvrez leur fiche pour commander.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link to="/categories" search={{}}>
              <LayoutGrid aria-hidden /> Parcourir les catégories
            </Link>
          </Button>
        </div>

        <section className="mt-8" aria-label="Recherche et filtres du catalogue">
          <label className="flex max-w-2xl items-center gap-3 rounded-full border border-border bg-input/60 px-4 py-3 focus-within:ring-2 focus-within:ring-ring">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher un produit ou une boutique…"
              aria-label="Rechercher dans les produits publiés"
              className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </label>

          <div className="mt-4 flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Filtrer les produits par catégorie">
            {["Tout", ...categories].map((item) => (
              <Button
                key={item}
                type="button"
                variant={item === category ? "default" : "outline"}
                aria-pressed={item === category}
                onClick={() => setCategory(item)}
                className="h-11 shrink-0 text-xs"
              >
                {item}
              </Button>
            ))}
          </div>
        </section>

        <section className="mt-7" aria-live="polite" aria-label="Liste des produits publiés">
          <p className="text-sm text-muted-foreground">
            {visible.length} produit{visible.length !== 1 ? "s" : ""} affiché{visible.length !== 1 ? "s" : ""}
          </p>
          {visible.length ? (
            <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {visible.map((product) => (
                <ProductCard key={product.id} p={product} />
              ))}
            </ul>
          ) : (
            <div className="mt-5 border-y border-border py-14 text-center">
              <PackageSearch className="mx-auto mb-4 h-9 w-9 text-muted-foreground" aria-hidden />
              <p className="text-sm text-muted-foreground">
                {products.length
                  ? "Aucun produit ne correspond à votre recherche ou à ce filtre."
                  : "Aucun produit publié pour le moment."}
              </p>
              {products.length && (query || category !== "Tout") ? (
                <Button
                  type="button"
                  variant="outline"
                  className="mt-5"
                  onClick={() => {
                    setQuery("");
                    setCategory("Tout");
                  }}
                >
                  Effacer la recherche et les filtres
                </Button>
              ) : null}
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
