# Plan: Tema claro/oscuro + toggle de idioma

## Objetivo
Agregar botón de cambio de tema (claro/oscuro, actual oscuro) y botón de cambio de idioma funcional, con persistencia en `localStorage`, siguiendo el estilo Tailwind existente.

## Alcance
- Tema: toggle manual con persistencia; soporte light/dark vía clase `dark` en `<html>` + variables CSS.
- Idioma: español/inglés para UI (navegación/CTA) + atributo `lang`; persistencia. Traducción completa de contenido queda fuera de alcance (follow-up).

## Cambios previstos
1. `tailwind.config.mjs`: `darkMode: 'class'`.
2. `src/styles/index.css`: variables CSS `--color-*` para light (`:root`) y dark (`.dark`); tokens Tailwind referencian vars.
3. `src/layouts/Layout.astro`: script inline en `<head>` aplica tema/idioma guardados antes del paint; `lang` dinámico.
4. `src/components/Header.astro`: botones toggle (sol/luna, globo) con clases existentes; script actualiza icono/texto y labels `data-i18n`.
5. `src/lib/i18n.ts`: diccionario es/en para chrome + helper `applyLang`.
6. `src/components/Header.astro` nav labels usan `data-i18n` keys.

## Riesgos
- Refactor de tokens a variables CSS puede afectar componentes; validar build.
- Sin traducción completa, solo chrome cambia de idioma.

## Validación
- `npm run build` sin errores.
- Toggle tema persiste tras reload; toggle idioma cambia labels y `lang`.

## Abierto
- Ninguno.
