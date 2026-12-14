<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

<!-- LOVABLE:END -->

Use the generated full-resolution Shop Crew Hub logo for visible brand presentations and its derived text-free illustration for small navigation, favicon, and app-icon surfaces, because fine lettering and feature labels cannot remain legible at tiny sizes.

All authentication providers return through the public `/auth/callback` route, which verifies the stored session before sending users to a sanitized same-origin destination, so external OAuth and email confirmation never land directly on a protected page.

The /auth parent must render Outlet for its callback child instead of the sign-in form, so the callback actually runs; validate the returned identity before protected navigation.

Public category tiles navigate to the products route using canonical category slugs; all catalog filters resolve slugs and legacy labels through the shared category mapping with exact normalized matching, never product-name guessing, so existing products and saved links remain readable without database rewrites.

Homepage and category listings reuse the same product card and existing catalog reads; popularity and promotions require actual supporting data, never inferred from stock or recency.

MCP tools are read-only, verify OAuth client tokens, and use caller-scoped database clients plus RLS; order reads additionally filter buyer_id to the caller to avoid exposing role-wide data.

OAuth consent uses the existing sign-in flow with a canonical same-origin return path, and auth/MCP routes are excluded from offline navigation caching.

Browser agent registrations live in the visible screen component and expose only current-view reads, with best-effort static-name telemetry and no consequential actions.

Keep TanStack Start as the framework; select Nitro's Vercel preset only when VERCEL=1 and disable Vercel framework autodetection, so external deployment does not replace the existing Lovable runtime or discard server functions.

Support requests use authenticated, validated server writes with caller-scoped RLS and an admin read surface; professional applications stay in the existing application workflow to avoid duplicating decisions.

Private API keys live only in project secrets read via process.env inside server functions/routes; never VITE_-prefixed or returned to the client, because the user requires all keys server-side.

Seller product photos use the native file picker and authenticated, signature-validated uploads to private storage; a public photo route serves only exact images linked to published products in active shops, preserving storage privacy and stable catalogue URLs.

Role checks in public.has_role allow only the caller's own identity, verified administrators, or the trusted service role; inspect administrator membership directly inside the definer to avoid recursive RLS checks.

Keep marketplace motion in CSS with a view-scoped IntersectionObserver; honor prefers-reduced-motion and leave content visible without JavaScript so animations never block shopping.
