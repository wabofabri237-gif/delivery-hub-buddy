import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/product-photo/$owner/$shop/$file")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const uuid = /^[0-9a-f-]{36}$/i;
        if (
          !uuid.test(params.owner) ||
          !uuid.test(params.shop) ||
          !/^[0-9a-f-]{36}\.(jpg|png|webp)$/i.test(params.file)
        )
          return new Response(null, { status: 404 });
        const path = `${params.owner}/${params.shop}/${params.file}`;
        const url = `/api/public/product-photo/${path}`;
        const { publicSupabase } = await import("@/lib/supabase-public.server");
        const { data: product, error } = await publicSupabase()
          .from("products")
          .select("id, shops!inner(is_active)")
          .eq("shop_id", params.shop)
          .eq("image_url", url)
          .eq("is_published", true)
          .eq("shops.is_active", true)
          .limit(1)
          .maybeSingle();
        if (error || !product) return new Response(null, { status: 404 });
        // Private storage is read only after a public catalogue row authorizes this exact photo.
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: photo, error: downloadError } = await supabaseAdmin.storage
          .from("product-photos")
          .download(path);
        if (downloadError || !photo) return new Response(null, { status: 404 });
        return new Response(photo, {
          headers: {
            "Content-Type": photo.type,
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
    },
  },
});
