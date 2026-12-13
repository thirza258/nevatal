# Documentación de la aplicación Nevatal

## Descripción general
Nevatal es una plataforma de herramientas de IA de código abierto con frontend React y backend Django. Admite OpenAI, Google Gemini y OpenRouter.

## Idiomas compatibles
English, 简体中文, 日本語, हिन्दी, Bahasa Indonesia, Español y Русский.

## Internacionalización
- Utiliza `i18next` y `react-i18next`
- Las traducciones se organizan por namespace en `src/locales/<locale>/`
- `en` es el idioma predeterminado y de respaldo
- La selección se guarda en el navegador y en la sesión del backend

## Rutas locales
Las páginas localizadas usan prefijos como `/es/`. Al cambiar de idioma se conserva la página equivalente.

## SEO
Cada página localizada tiene título, descripción, URL canónica y hreflang propios. El sitemap incluye las páginas estáticas indexables.

## Directrices de traducción
- No traducir código, valores enum, campos de API, URLs ni campos de base de datos
- Conservar los marcadores de interpolación
- No traducir automáticamente contenido generado por usuarios
- No marcar traducciones no revisadas como revisadas

## Validación
Ejecuta `npm --prefix hub run i18n:check` para comprobar claves, valores vacíos y marcadores.
