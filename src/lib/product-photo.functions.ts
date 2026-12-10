import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { photoMatchesType, validateProductPhoto } from "./product-photo";

export const uploadProductPhoto = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: FormData) => {
    if (!(input instanceof FormData)) throw new Error("Photo manquante.");
    const photo = input.get("photo");
    if (!(photo instanceof File)) throw new Error("Choisissez une photo.");
    validateProductPhoto(photo);
    return input;
  })
  .handler(async ({ data, context }) => {
    const photo = data.get("photo");
    if (!(photo instanceof File)) throw new Error("Photo manquante.");
    const { data: shop, error: shopError } = await context.supabase.from("shops")
      .select("id, is_active").eq("owner_id", context.userId).maybeSingle();
    if (shopError || !shop?.is_active) throw new Error("Une boutique active est nécessaire pour importer des photos.");
    const bytes = new Uint8Array(await photo.arrayBuffer());
    if (!photoMatchesType(bytes, photo.type)) throw new Error("Ce fichier n'est pas une photo valide.");
    const extension = photo.type === "image/jpeg" ? "jpg" : photo.type === "image/png" ? "png" : "webp";
    const file = `${crypto.randomUUID()}.${extension}`;
    const path = `${context.userId}/${shop.id}/${file}`;
    const { error } = await context.supabase.storage.from("product-photos").upload(path, bytes, { contentType: photo.type, upsert: false });
    if (error) throw new Error("Importation impossible. Vérifiez votre connexion et réessayez.");
    return { url: `/api/public/product-photo/${path}`, path };
  });

export const discardProductPhoto = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { path: string }) => input)
  .handler(async ({ data, context }) => {
    if (!data.path.startsWith(`${context.userId}/`) || data.path.includes("..")) throw new Error("Photo inaccessible.");
    const { error } = await context.supabase.storage.from("product-photos").remove([data.path]);
    if (error) throw new Error("Suppression de la photo impossible.");
    return { ok: true };
  });