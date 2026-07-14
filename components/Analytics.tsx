/**
 * Google Analytics (gtag.js).
 *
 * Renders only when `NEXT_PUBLIC_GA_ID` is set. Provide it via the Vercel
 * project env settings (e.g. `NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX`); it's inlined at
 * build time, so analytics stays OFF in local/dev builds that lack the key.
 *
 * React 19 hoists the async gtag script to <head> and dedupes it.
 */
export function Analytics() {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  if (!gaId) return null;

  return (
    <>
      <script
        async
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
      />
      <script
        id="ga-init"
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`,
        }}
      />
    </>
  );
}
