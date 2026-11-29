# Plan: Accesibilidad, tema claro y sistema de traducciones

## Objetivo
Mejorar legibilidad del tema claro, revisar estados interactivos y completar i18n ES/EN con archivos centralizados.

## Fases

### Fase 1 — Infraestructura i18n
- Crear `src/i18n/es.json` y `src/i18n/en.json` con todas las claves del catálogo (header, hero, about, certifications, universe, skills, projects, contact, footer, layout).
- Reemplazar `src/lib/i18n.ts` para cargar JSONs y exponer `t(key, lang)` + fallback a `es` registrando clave faltante en consola.
- Mover textos hardcodeados de componentes Astro/React a `data-i18n` / props traducidas.

### Fase 2 — Tema claro accesible
- Ajustar variables light en `src/styles/index.css`: fondos #FFFFFF/#F9FAFB, texto #111827/#374151, bordes #D1D5DB.
- Asegurar hover/focus/active/disabled visibles: usar `ring-2 ring-accentBlue`, `bg-accentBlue/10`, bordes más oscuros en light.
- Revisar cada componente interactivo (botones, links, tarjetas, inputs, modales, tooltips) para contraste AA en ambos temas.

### Fase 3 — Estados interactivos
- Estandarizar focus ring y hover en Header, ContactForm, ProjectsGrid, SkillsMatrix, TechnologyUniverse, ProjectPanel.
- Verificar modales: focus trap, Escape, aria labels.

### Fase 4 — Traducción completa
- Traducir todos los textos de componentes y datos (projects/technologies/universe) o marcarlos con claves.
- Footer, Layout a11y strings, SEO titles.

### Fase 5 — Validación
- Build, prueba manual tema claro/oscuro, hover/focus, cambio ES/EN, persistencia localStorage, sin textos sin traducir.

## Riesgos
- Volumen de traducción de data JSON (119 proyectos) — puede requerir automatización o dejar descripciones.
- Refactor de tokens a vars ya iniciado; mantener compatibilidad.

## Validación
- `npm run build` sin errores.
- `npm audit` 0 vulns.

## Abierto
- ¿Traducir descripciones de proyectos (119) o solo UI chrome? Recomendado: UI chrome + títulos; descripciones mantener idioma original.
