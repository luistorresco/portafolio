# Plan: Accesibilidad, tema claro y traducciones

## Estado actual
- Infraestructura i18n creada (`src/i18n/es.json`, `en.json`, `src/lib/i18n.ts`).
- Tema claro con variables CSS y focus ring.
- Pendiente: textos hardcodeados en componentes (About, SkillsMatrix, ProjectsGrid, ContactForm, Universe, etc.) no usan traducciones; contraste light en hover.

## Problema reportado
En sección de categorías/habilidades, textos como "Configuración, optimización de kernel..." no son visibles (contraste) y no se traducen al cambiar idioma.

## Tareas
1. About.astro: reemplazar strings hardcodeados por `data-i18n` y usar i18n loader; traducir competencias/milestones (mover a JSON o mantener ES).
2. SkillsMatrix.tsx: usar i18n para badge, heading, subtext, placeholders, empty state, categorías; aplicar `applyLang` en cambio de idioma; re-render labels.
3. Asegurar contraste light: en `.dark` ausente (light), textos de tarjetas/botones legibles; ajustar hover states para no mezclar colores.
4. ProjectsGrid.tsx, ContactForm.tsx, TechnologyUniverse: migrar strings a i18n.
5. Validar build, tema claro/oscuro, hover/focus, cambio ES/EN, persistencia.

## Riesgos
- Componentes React islands requieren pasar lang o leer localStorage al montar.
- Datos (technologies/universe) con descripciones en ES; traducción completa fuera de alcance inicial.

## Validación
- `npm run build` OK.
- `npm audit` 0.
- Prueba manual.

## Abierto
- ¿Traducir descripciones de tecnologías o solo UI chrome? Recomendado: UI chrome.
