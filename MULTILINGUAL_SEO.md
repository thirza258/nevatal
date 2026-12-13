# Multilingual SEO

The public hub uses `/en` compatibility paths, `/zh-CN`, `/ja`, `/hi`, `/id`,
`/es`, and `/ru` locale-prefixed routes. English remains the canonical fallback.

- Canonical URLs are generated per locale.
- Reciprocal hreflang and `x-default` links are emitted.
- Static public routes are included in the localized sitemap.
- Open Graph locale values use the supported locale mapping.
- `document.documentElement.lang` follows the selected locale.

WordPress article titles and bodies require localized posts or a translation
plugin at the source. The application sends `Accept-Language` and separates
locale caches; it does not machine-translate or overwrite WordPress content.

Run:

```bash
npm --prefix hub run i18n:check
npm --prefix hub test
npm --prefix hub exec vite build
```
