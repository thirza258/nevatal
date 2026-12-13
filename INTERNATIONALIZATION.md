# Internationalization

Nevatal uses `i18next` and `react-i18next` for the React applications.

## Supported locales

`en`, `zh-CN`, `ja`, `hi`, `id`, `es`, and `ru`.

English is the canonical source and fallback locale. The hub persists the
visitor's explicit choice in `nevatal_hub_language` and otherwise resolves
browser language preferences.

## Locale resources

Translations live in each application's `src/locales/<locale>/` directories,
organized by namespace. Locale resource modules are lazy-loaded after the
English fallback resource initializes.

Do not translate programming identifiers or store translated display values as
database identifiers.

## Validation

Run the hub coverage check with:

```bash
npm --prefix hub run i18n:check
```

The check verifies that every English namespace key exists in every locale,
that values are non-empty strings, and that interpolation placeholders match.

## Current implementation boundary

The current implementation localizes the public hub navigation and language
selector. It does not claim that the full public hub, workspace, WordPress
articles, email templates, or backend responses are translated. Publishing
localized routes or multilingual sitemap entries for untranslated page bodies
is intentionally avoided.

## Current translated surfaces

- Hub navigation and localized SEO metadata.
- Hub localized static routes and sitemap alternate relationships.
- Agent World building, status, roster, details and settings labels.
- Workspace navigation, sidebar, tool names and API-key removal confirmation.
- Django locale cookie/session preference endpoint and locale request header.

WordPress article bodies, provider-generated text, full legal text, and
localized email templates remain content-source work rather than UI labels.
