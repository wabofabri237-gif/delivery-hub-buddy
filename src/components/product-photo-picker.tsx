import { useEffect, useId, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { validateProductPhoto } from "@/lib/product-photo";

export function ProductPhotoPicker({ file, existingUrl, disabled, onChange }: {
  file: File | null; existingUrl: string | null; disabled: boolean; onChange: (file: File | null) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!file) { setPreview(null); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const image = preview ?? existingUrl;
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-xs text-muted-foreground">Photo du produit</label>
      {image && <img src={image} alt="Photo du produit sélectionnée" className="h-36 w-36 rounded-lg border border-border object-cover" />}
      <input id={id} ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={disabled}
        onChange={(event) => {
          const selected = event.target.files?.[0];
          if (!selected) return;
          try { validateProductPhoto(selected); setError(null); onChange(selected); }
          catch (e) { setError(e instanceof Error ? e.message : "Photo invalide."); }
          event.target.value = "";
        }} />
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" disabled={disabled} onClick={() => input.current?.click()}><ImagePlus aria-hidden />{image ? "Changer la photo" : "Choisir dans la galerie"}</Button>
        {file && <Button type="button" size="icon" variant="outline" disabled={disabled} onClick={() => onChange(null)} aria-label="Annuler la nouvelle photo" title="Annuler la nouvelle photo"><X aria-hidden /></Button>}
      </div>
      <p className="text-xs text-muted-foreground">JPG, PNG ou WebP · 10 Mo maximum</p>
      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
    </div>
  );
}