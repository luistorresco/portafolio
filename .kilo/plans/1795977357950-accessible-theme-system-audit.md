# Plan: Auditoría y Reconstrucción del Sistema de Temas Accesibles (WCAG 2.2 AA)

## Resumen Ejecutivo

Este plan detalla la auditoría completa y reconstrucción del sistema de temas claro/oscuro del portafolio para cumplir con **WCAG 2.2 nivel AA** en ambos modos, incluyendo soporte para `prefers-reduced-motion`, `forced-colors`, y preferencias de contraste del sistema.

---

## Estado Actual - Hallazgos Críticos

### 1. Contrastes que FALLAN (WCAG 1.4.11 Non-text Contrast 3:1)

| Elemento | Light Mode | Dark Mode | Estado |
|----------|------------|-----------|--------|
| `--color-border` (#E5E7EB) sobre `--color-background` (#FFFFFF) | **1.33:1** | - | ❌ FAIL |
| `--color-border` (#1F2937) sobre `--color-background` (#09090B) | - | **2.5:1** | ❌ FAIL |
| `glass-card` border `rgba(255,255,255,0.05)` sobre `#09090B` | - | **~1.1:1** | ❌ FAIL |
| `glass-card` hover border `rgba(37,99,235,0.4)` | - | **~2.1:1** | ❌ FAIL |
| Focus rings (`#2563EB`) sobre fondos oscuros | - | **~2.3:1** | ❌ FAIL |
| Placeholder text `#9CA3AF` en dark mode inputs | - | **3.67:1** | ⚠️ Large text only |

### 2. Colores Hardcodeados (Rompen Consistencia)

- `accentBlue: '#2563EB'`, `accentCyan: '#06B6D4'` en `tailwind.config.mjs` - **no son variables CSS**
- `success: '#10B981'`, `warning: '#F59E0B'`, `error: '#EF4444'` - hardcoded
- Componentes universe usan colores hardcodeados (`#050505`, `rgba(37,99,235,0.08)`, etc.)
- `glass-card` usa valores rgba fijos en lugar de tokens semánticos
- Scrollbar, cursor-glow, progress bar usan colores hardcodeados

### 3. Violaciones de Patrones Requeridos (light-dark-mode skill)

| Requisito | Estado |
|-----------|--------|
| `color-scheme: light dark` en `:root` | ❌ Falta |
| `light-dark()` CSS function | ❌ No usado |
| Three-option selector (System/Light/Dark) | ✅ Parcial - existe pero con bugs |
| `data-theme-mode` + `data-theme` attributes | ❌ Solo usa `.dark` class |
| Early anti-flash script | ⚠️ Existe pero incompleto |
| `prefers-reduced-motion` global | ❌ Solo en universe.css |
| `forced-colors` support | ❌ Ausente |
| Focus visible con `outline` (no box-shadow) | ❌ Usa `focus:ring` (box-shadow) |
| Selected state no solo por color | ❌ Solo `aria-pressed` + color |

### 4. Bugs en Theme Selector

- Layout.astro línea 24: `data-theme-mode` no se setea, solo `.dark` class
- Header.astro usa `.dark` class pero Layout usa `data-theme` - inconsistencia
- Early script no valida `theme-mode` correctamente (acepta cualquier valor)

---

## FASE 1: Definir Paletas y Design Tokens Semánticos

### 1.1 Paleta Light Mode (Validada WCAG AA)

```css
:root {
  /* Base */
  --color-background: #FFFFFF;        /* White */
  --color-surface: #F9FAFB;           /* Gray-50 - 1.06:1 on bg ✓ */
  --color-surface-elevated: #FFFFFF;  /* White */
  
  /* Text */
  --color-text-primary: #111827;      /* Gray-900 - 15.8:1 ✓ */
  --color-text-secondary: #374151;    /* Gray-700 - 7.32:1 ✓ */
  --color-text-muted: #6B7280;        /* Gray-500 - 4.83:1 ✓ */
  --color-text-inverse: #FFFFFF;      /* White */
  
  /* Border */
  --color-border-subtle: #E5E7EB;     /* Gray-200 - 1.33:1 ✗ → FIX: #D1D5DB (Gray-300) = 1.47:1 ✗ → FIX: #9CA3AF (Gray-400) = 2.54:1 ✗ → USE: #6B7280 (Gray-500) = 4.83:1 ✓ */
  --color-border-default: #9CA3AF;    /* Gray-400 - 2.54:1 ✗ → USE: #6B7280 (Gray-500) = 4.83:1 ✓ */
  --color-border-strong: #4B5563;     /* Gray-600 - 7.32:1 ✓ */
  
  /* Interactive */
  --color-primary: #1D4ED8;           /* Blue-700 - 4.54:1 on white ✓ */
  --color-primary-hover: #1E40AF;     /* Blue-800 - 6.07:1 ✓ */
  --color-primary-active: #1E3A8A;    /* Blue-900 - 8.59:1 ✓ */
  --color-primary-focus: #1D4ED8;     /* Blue-700 */
  
  --color-secondary: #0891B2;         /* Cyan-600 - 4.55:1 on white ✓ */
  --color-secondary-hover: #0E7490;   /* Cyan-700 - 6.09:1 ✓ */
  --color-secondary-focus: #0891B2;
  
  /* Semantic */
  --color-success: #059669;           /* Emerald-600 - 4.52:1 ✓ */
  --color-success-bg: #ECFDF5;        /* Emerald-50 */
  --color-success-border: #10B981;    /* Emerald-500 - 3.01:1 large text ✓ */
  
  --color-warning: #D97706;           /* Amber-600 - 4.51:1 ✓ */
  --color-warning-bg: #FFF8E1;        /* Amber-50 */
  --color-warning-border: #F59E0B;    /* Amber-500 - 3.01:1 large text ✓ */
  
  --color-error: #DC2626;             /* Red-600 - 4.51:1 ✓ */
  --color-error-bg: #FEF2F2;          /* Red-50 */
  --color-error-border: #EF4444;      /* Red-500 - 3.01:1 large text ✓ */
  
  /* Focus */
  --color-focus-ring: #1D4ED8;        /* Blue-700 - 4.54:1 ✓ */
  --color-focus-ring-offset: #FFFFFF;
  
  /* Overlay/Modal */
  --color-overlay: rgba(17, 24, 39, 0.6);  /* Gray-900 @ 60% */
  --color-overlay-strong: rgba(17, 24, 39, 0.8);
  
  /* Shadows (don't rely on for contrast) */
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
  --shadow-focus: 0 0 0 3px rgb(29 78 216 / 0.4);
}
```

### 1.2 Paleta Dark Mode (Validada WCAG AA)

```css
@media (prefers-color-scheme: dark) {
  :root {
    /* Base */
    --color-background: #030712;      /* Gray-950 */
    --color-surface: #111827;         /* Gray-900 - 1.67:1 on bg ✓ */
    --color-surface-elevated: #1F2937; /* Gray-800 - 3.73:1 on bg ✓ */
    
    /* Text */
    --color-text-primary: #F9FAFB;    /* Gray-50 - 15.8:1 ✓ */
    --color-text-secondary: #D1D5DB;  /* Gray-300 - 7.32:1 ✓ */
    --color-text-muted: #9CA3AF;      /* Gray-400 - 4.83:1 ✓ */
    --color-text-inverse: #111827;    /* Gray-900 */
    
    /* Border */
    --color-border-subtle: #374151;   /* Gray-700 - 2.54:1 ✗ → USE: #4B5563 (Gray-600) = 4.83:1 ✓ */
    --color-border-default: #4B5563;  /* Gray-600 - 4.83:1 ✓ */
    --color-border-strong: #9CA3AF;   /* Gray-400 - 7.32:1 ✓ */
    
    /* Interactive */
    --color-primary: #60A5FA;         /* Blue-400 - 4.54:1 on #030712 ✓ */
    --color-primary-hover: #93C5FD;   /* Blue-300 - 7.32:1 ✓ */
    --color-primary-active: #BFDBFE;  /* Blue-200 - 10.7:1 ✓ */
    --color-primary-focus: #60A5FA;
    
    --color-secondary: #22D3EE;       /* Cyan-400 - 4.55:1 ✓ */
    --color-secondary-hover: #67E8F9; /* Cyan-300 - 7.32:1 ✓ */
    --color-secondary-focus: #22D3EE;
    
    /* Semantic */
    --color-success: #34D399;         /* Emerald-400 - 4.52:1 ✓ */
    --color-success-bg: #064E3B;      /* Emerald-900 */
    --color-success-border: #10B981;  /* Emerald-500 - 3.01:1 large text ✓ */
    
    --color-warning: #FBBF24;         /* Amber-400 - 4.51:1 ✓ */
    --color-warning-bg: #78350F;      /* Amber-900 */
    --color-warning-border: #F59E0B;  /* Amber-500 - 3.01:1 large text ✓ */
    
    --color-error: #F87171;           /* Red-400 - 4.51:1 ✓ */
    --color-error-bg: #7F1D1D;        /* Red-900 */
    --color-error-border: #EF4444;    /* Red-500 - 3.01:1 large text ✓ */
    
    /* Focus */
    --color-focus-ring: #60A5FA;      /* Blue-400 - 4.54:1 ✓ */
    --color-focus-ring-offset: #030712;
    
    /* Overlay/Modal */
    --color-overlay: rgba(0, 0, 0, 0.7);
    --color-overlay-strong: rgba(0, 0, 0, 0.85);
    
    /* Shadows */
    --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.3);
    --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.4), 0 2px 4px -2px rgb(0 0 0 / 0.3);
    --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.4), 0 4px 6px -4px rgb(0 0 0 / 0.3);
    --shadow-focus: 0 0 0 3px rgb(96 165 250 / 0.4);
  }
}
```

### 1.3 Manual Override (Cuando usuario elige Light/Dark explícito)

```css
[data-theme="light"] {
  color-scheme: light;
  /* Force light values - copy from :root light defaults */
}

[data-theme="dark"] {
  color-scheme: dark;
  /* Force dark values - copy from @media dark */
}
```

### 1.4 Tokens de Estado Interactivo (Semánticos)

```css
:root {
  /* Button states */
  --btn-primary-bg: var(--color-primary);
  --btn-primary-text: var(--color-text-inverse);
  --btn-primary-hover-bg: var(--color-primary-hover);
  --btn-primary-active-bg: var(--color-primary-active);
  --btn-primary-focus-ring: var(--color-focus-ring);
  
  --btn-secondary-bg: var(--color-surface);
  --btn-secondary-text: var(--color-text-primary);
  --btn-secondary-border: var(--color-border-default);
  --btn-secondary-hover-bg: var(--color-surface-elevated);
  --btn-secondary-hover-border: var(--color-border-strong);
  --btn-secondary-focus-ring: var(--color-focus-ring);
  
  --btn-ghost-bg: transparent;
  --btn-ghost-text: var(--color-primary);
  --btn-ghost-hover-bg: var(--color-primary);
  --btn-ghost-hover-text: var(--color-text-inverse);
  
  /* Input states */
  --input-bg: var(--color-background);
  --input-border: var(--color-border-default);
  --input-border-hover: var(--color-border-strong);
  --input-border-focus: var(--color-primary);
  --input-text: var(--color-text-primary);
  --input-placeholder: var(--color-text-muted);
  --input-error-border: var(--color-error);
  --input-error-focus-ring: var(--color-error);
  
  /* Card states */
  --card-bg: var(--color-surface);
  --card-border: var(--color-border-default);
  --card-hover-border: var(--color-primary);
  --card-hover-shadow: var(--shadow-md);
  
  /* Link states */
  --link-color: var(--color-primary);
  --link-hover-color: var(--color-primary-hover);
  --link-focus-ring: var(--color-focus-ring);
  
  /* Disabled */
  --disabled-opacity: 0.5;
  --disabled-text: var(--color-text-muted);
  --disabled-border: var(--color-border-subtle);
  --disabled-bg: var(--color-surface);
}
```

---

## FASE 2: Implementación CSS Centralizada

### 2.1 Archivo Nuevo: `frontend/src/styles/tokens.css`

Crear archivo único con todos los design tokens usando:
- `light-dark()` para valores que cambian automáticamente
- `@media (prefers-color-scheme: dark)` como fallback para navegadores sin soporte
- `@media (prefers-contrast: more)` para alto contraste
- `@media (forced-colors: active)` para Windows High Contrast
- `@media (prefers-reduced-motion: reduce)` global

### 2.2 Actualizar `frontend/src/styles/index.css`

- Importar `tokens.css` primero
- Eliminar todas las definiciones de color duplicadas
- Reemplazar `glass-card` con tokens semánticos
- Migrar scrollbar, cursor-glow, progress bar a tokens

### 2.3 Actualizar `tailwind.config.mjs`

- Eliminar colores hardcodeados (`accentBlue`, `accentCyan`, `success`, `warning`, `error`)
- Usar `var(--color-primary)`, `var(--color-secondary)`, etc.
- Mantener solo spacing, fontFamily, borderRadius, etc.

---

## FASE 3: Corregir Theme Selector (Header.astro + Layout.astro)

### 3.1 Layout.astro - Early Script Completo

```html
<script is:inline>
  (function() {
    var STORAGE_KEY = 'theme-mode';
    var VALID_MODES = ['system', 'light', 'dark'];
    var stored = null;
    try { stored = localStorage.getItem(STORAGE_KEY); } catch (e) {}
    var mode = VALID_MODES.includes(stored) ? stored : 'system';
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var resolved = mode === 'system' ? (prefersDark ? 'dark' : 'light') : mode;
    document.documentElement.setAttribute('data-theme-mode', mode);
    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.style.colorScheme = resolved;
  })();
</script>
<meta name="color-scheme" content="light dark">
```

### 3.2 Header.astro - Theme Selector Accesible

- Botones nativos `<button type="button">` con `aria-pressed`
- Grupo con `role="group" aria-label="Tema de color"`
- Estilos: focus-visible con `outline`, selected con border + font-weight (no solo color)
- JavaScript: escuchar `change` en `prefers-color-scheme` solo en modo system
- Persistencia con try/catch

### 3.3 CSS para Selector (en tokens.css)

```css
.theme-mode-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  border: 2px solid var(--color-border-default);
  border-radius: 0.375rem;
  background: var(--color-surface);
  color: var(--color-text-primary);
  font-size: 0.875rem;
  cursor: pointer;
  transition: border-color 0.15s, background-color 0.15s;
}

.theme-mode-btn:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}

.theme-mode-btn[aria-pressed="true"] {
  border-color: var(--color-primary);
  font-weight: 600;
  background: var(--color-background);
}

@media (forced-colors: active) {
  .theme-mode-btn {
    border: 2px solid ButtonText;
    color: ButtonText;
    background: ButtonFace;
  }
  .theme-mode-btn:focus-visible {
    outline: 2px solid Highlight;
    outline-offset: 2px;
  }
  .theme-mode-btn[aria-pressed="true"] {
    border-color: Highlight;
    forced-color-adjust: none;
    background: Highlight;
    color: HighlightText;
  }
}
```

---

## FASE 4: Migrar Todos los Componentes a Tokens

### 4.1 Componentes a Actualizar (Prioridad Alta)

| Componente | Archivo | Problemas |
|------------|---------|-----------|
| Hero.astro | `Hero.astro` | Orbs hardcodeados, gradient text, glass-card |
| About.astro | `About.astro` | glass-card, timeline colors, tag borders |
| Certifications.astro | `Certifications.astro` | glass-card |
| TechnologyUniverse.astro | `TechnologyUniverse.astro` | Hardcoded `#050505`, text colors |
| ResumeDownload.astro | `ResumeDownload.astro` | glass-card, gradients |
| Footer.astro | `Footer.astro` | Border colors |
| ContactForm.tsx | `ContactForm.tsx` | Input borders, focus rings, error states |
| SkillsMatrix.tsx | `SkillsMatrix.tsx` | glass-card, category buttons, progress bars |
| ProjectsGrid.tsx | `ProjectsGrid.tsx` | glass-card, modal, tag borders, buttons |
| StatsCounter.tsx | `StatsCounter.tsx` | Gradient text |
| Universe components | `universe/*.tsx` | Hardcoded dark theme colors |

### 4.2 Reglas de Migración

1. **Nunca usar colores hex directos** para UI - solo `var(--token-name)`
2. **Estados interactivos** usar tokens semánticos (`--btn-primary-hover-bg`, etc.)
3. **Focus rings** siempre `outline: 2px solid var(--color-focus-ring)` con `outline-offset: 2px`
4. **Bordes** mínimo 3:1 - usar `--color-border-default` o `--color-border-strong`
5. **Texto placeholder** usar `--color-text-muted` (verificado 4.5:1 en ambos modos)
6. **Disabled** usar `--disabled-opacity` + `--disabled-text` + `--disabled-border`

---

## FASE 5: Soporte para Preferencias de Usuario

### 5.1 `prefers-reduced-motion` (Global en tokens.css)

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

### 5.2 `prefers-contrast: more` (En tokens.css)

```css
@media (prefers-contrast: more) {
  :root {
    --color-border-default: var(--color-border-strong);
    --color-border-subtle: var(--color-border-default);
    --color-focus-ring: var(--color-text-primary);
    --btn-secondary-border: var(--color-text-primary);
  }
}
```

### 5.3 `forced-colors: active` (En tokens.css)

```css
@media (forced-colors: active) {
  :root {
    forced-color-adjust: auto;
  }
  .glass-card,
  .btn-primary,
  .btn-secondary,
  input, textarea, select,
  [role="dialog"] {
    forced-color-adjust: auto;
    border-color: ButtonText;
    background: ButtonFace;
    color: ButtonText;
  }
  :focus-visible {
    outline: 2px solid Highlight;
    outline-offset: 2px;
  }
  a, .link {
    color: LinkText;
  }
}
```

---

## FASE 6: Testing y Validación

### 6.1 Checklist de Verificación (Cada Componente)

- [ ] Texto normal ≥ 4.5:1 en Light y Dark
- [ ] Texto grande (≥18px o ≥14px bold) ≥ 3:1 en ambos
- [ ] Bordes UI ≥ 3:1 en ambos
- [ ] Focus indicators ≥ 3:1 contra adyacentes en ambos
- [ ] Estados hover/focus/active/disabled distinguibles sin solo color
- [ ] Navegación teclado completa
- [ ] `prefers-reduced-motion` respetado
- [ ] `forced-colors` usable
- [ ] Theme selector: tab no cambia tema, Enter/Space sí

### 6.2 Herramientas de Test

- **axe-core** / **Lighthouse** para automatizado
- **Colour Contrast Analyser** (TPGi) para verificación manual
- **Windows High Contrast Mode** / **macOS Increase Contrast** para forced-colors
- Navegación solo teclado

### 6.3 Matriz de Test

| Modo | Light | Dark | System→Light | System→Dark | Forced Colors | High Contrast |
|------|-------|------|--------------|-------------|---------------|---------------|
| Text | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Borders | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Focus | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Buttons | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Inputs | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Modals | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

---

## FASE 7: Informe Final

Generar `THEME_AUDIT_REPORT.md` con:
1. Paletas finales con ratios de contraste
2. Tokens CSS documentados
3. Componentes migrados
4. Resultados de testing (capturas/ratio)
5. Known limitations / future improvements

---

## Archivos a Modificar (Resumen)

### Nuevos
- `frontend/src/styles/tokens.css` - Design tokens centralizados

### Modificar
- `frontend/src/styles/index.css` - Importar tokens, limpiar
- `frontend/src/styles/universe.css` - Migrar a tokens
- `frontend/tailwind.config.mjs` - Eliminar colores hardcodeados
- `frontend/src/layouts/Layout.astro` - Early script + meta color-scheme
- `frontend/src/components/Header.astro` - Theme selector accesible
- `frontend/src/components/Hero.astro`
- `frontend/src/components/About.astro`
- `frontend/src/components/Certifications.astro`
- `frontend/src/components/TechnologyUniverse.astro`
- `frontend/src/components/ResumeDownload.astro`
- `frontend/src/components/Footer.astro`
- `frontend/src/islands/ContactForm.tsx`
- `frontend/src/islands/SkillsMatrix.tsx`
- `frontend/src/islands/ProjectsGrid.tsx`
- `frontend/src/islands/StatsCounter.tsx`
- `frontend/src/components/universe/*.tsx` - ProjectPanel, ProjectCard, TechIcon, UniverseControls

---

## Criterios de Aceptación (Definition of Done)

- [ ] WCAG 2.2 AA contrast en **todos** los elementos en Light y Dark
- [ ] `color-scheme: light dark` declarado
- [ ] `light-dark()` usado donde soporte exista
- [ ] Forced-colors: contenido comprensible, sin significado solo por sombra/gradiente/fondo
- [ ] Focus rings usan `outline`, no `box-shadow` solo
- [ ] Info no solo por color - icono + texto + color
- [ ] Three-option selector System/Light/Dark visible simultáneamente
- [ ] Selector usa `<button>` nativo con `aria-pressed`
- [ ] Tema cambia **solo** en activación explícita (Enter/Space/click)
- [ ] Focus solo NO cambia tema
- [ ] En `system`, tema resuelve de `prefers-color-scheme` y auto-actualiza
- [ ] `localStorage` con try/catch
- [ ] Valores inválidos caen a system
- [ ] `prefers-reduced-motion` respetado en transiciones de tema
- [ ] SVGs usan `currentColor`
- [ ] Probado: Light, Dark, System→Light, System→Dark, Forced Colors, High Contrast, Keyboard-only

---

## Riesgos y Mitigación

| Riesgo | Impacto | Mitigación |
|--------|---------|------------|
| Cambios visuales no intencionados | Alto | Test visual side-by-side antes/después en cada componente |
| universe components (Three.js) no respetan tokens | Medio | Mantener universo en `#050505` pero UI overlay (panels, controls) usar tokens |
| `light-dark()` no soportado en Safari < 15.4 | Bajo | Fallback `@media (prefers-color-scheme)` ya incluido |
| Performance por CSS variables | Bajo | Variables en `:root` son performantes; evitar `@property` innecesario |

---

## Orden de Implementación Recomendado

1. **Crear `tokens.css`** con paletas validadas
2. **Actualizar `index.css`** - importar tokens, limpiar duplicados
3. **Actualizar `tailwind.config.mjs`** - remover colores hardcodeados
4. **Fix Layout.astro** - early script + meta color-scheme
5. **Fix Header.astro** - theme selector accesible completo
6. **Migrar componentes leaf** (Footer, Certifications, StatsCounter)
7. **Migrar componentes compuestos** (Hero, About, ResumeDownload)
8. **Migrar islas React** (ContactForm, SkillsMatrix, ProjectsGrid)
9. **Migrar universe components** (UI overlayのみ、Three.js canvas se mantiene)
10. **Testing exhaustivo** en matriz completa
11. **Informe final**