# Full Internationalization (i18n) Plan

## Objective
Translate ALL visible text on the website to English, including UI chrome, validation messages, dynamic data content, and 3D universe components.

## Current State
- ✅ i18n system exists (`src/lib/i18n.ts`, `src/i18n/es.json`, `src/i18n/en.json`)
- ✅ Header, Hero, About, Certifications, Universe, SkillsMatrix, Resume, Footer, Layout - have translations via `data-i18n`
- ❌ **ProjectsGrid.tsx** - Hardcoded Spanish throughout
- ❌ **ContactForm.tsx** - Validation & toast messages in Spanish
- ❌ **StatsCounter.tsx** - Stat labels in Spanish
- ❌ **TechnologyUniverseCanvas.tsx** - Loading/error messages in Spanish
- ❌ **UniverseControls.tsx** - Button labels in Spanish
- ❌ **ProjectPanel.tsx** - Multiple labels in Spanish
- ❌ **ProjectCard.tsx** - Button text & aria-labels in Spanish
- ❌ **Hero.astro** - Terminal text (guest@luistorres:~$)
- ❌ **Data files** - `projects.json`, `technologies.json`, `universe.json` contain Spanish content

## Strategy

### 1. UI Chrome Translation (React Components)
Add translation keys to `es.json`/`en.json` and replace hardcoded strings with `t()` function calls or `data-i18n` attributes.

**Files to update:**
- `src/islands/ProjectsGrid.tsx` - Search, sort, filters, pagination, modal, empty states
- `src/islands/ContactForm.tsx` - Validation messages, toast notifications
- `src/islands/StatsCounter.tsx` - Stat labels
- `src/islands/TechnologyUniverseCanvas.tsx` - Loading/error states
- `src/components/universe/UniverseControls.tsx` - Motion toggle, reset, labels
- `src/components/universe/ProjectPanel.tsx` - Panel labels, empty state
- `src/components/universe/ProjectCard.tsx` - GitHub/Demo buttons, aria-labels

### 2. Astro Components
- `src/components/Hero.astro` - Terminal text (add `data-i18n`)

### 3. Data Content Strategy
**Decision needed:** Portfolio data (projects, technologies) represents real work artifacts. Options:

**Option A: Bilingual Data Files (Recommended)**
- Create `projects.en.json`, `technologies.en.json`, `universe.en.json`
- Load appropriate file based on current language
- Modify `portfolioData.ts` to accept language parameter

**Option B: Translation Keys in Data**
- Add `title_en`, `description_en`, `details_en` fields to JSON
- Use i18n system to resolve

**Option C: Keep Data in Original Language**
- Only translate UI chrome (buttons, labels, placeholders)
- Portfolio content stays as authored (common for dev portfolios)

**Recommendation:** Option A for technologies/universe (UI-facing), Option C for projects (content-heavy). But user wants ALL text translatable, so Option A for all.

### 4. Implementation Approach

#### Phase 1: UI Chrome (Components)
1. Add all missing keys to `es.json` and `en.json`
2. Update each React component to use `t()` from `@/lib/i18n` or `data-i18n` pattern
3. For React islands, use the existing `langchange` event listener pattern (like SkillsMatrix)

#### Phase 2: Data Files
1. Create `projects.en.json`, `technologies.en.json`, `universe.en.json`
2. Update `portfolioData.ts` to load language-specific data
2. Update `getProjects()`, `getTechnologies()`, `getUniverse()` to accept `lang` parameter
3. Pass language from components via context or props

#### Phase 3: Astro Components
1. Add `data-i18n` attributes to Hero terminal text
2. Ensure Layout applies lang to html tag (already done)

## Validation
- Build passes (`npm run build`)
- Switch language via header toggle - all UI updates
- No hardcoded Spanish strings remain in components
- Data loads correctly in both languages

## Open Questions
1. **Data translation approach** - Confirm Option A (bilingual JSON files) for all data
2. **Project details** - Translate `details` field in projects.json (very long text)?
3. **Technology categories** - Categories like "Containers", "Reverse Proxy" are English in technologies.json but Spanish in universe.json ("Lenguajes", "DevOps & Infra") - normalize?

## Files to Modify

### i18n JSON Files
- `src/i18n/es.json` - Add ~80 new keys
- `src/i18n/en.json` - Add ~80 new keys

### React Components (7 files)
- `src/islands/ProjectsGrid.tsx`
- `src/islands/ContactForm.tsx`
- `src/islands/StatsCounter.tsx`
- `src/islands/TechnologyUniverseCanvas.tsx`
- `src/components/universe/UniverseControls.tsx`
- `src/components/universe/ProjectPanel.tsx`
- `src/components/universe/ProjectCard.tsx`

### Astro Components (1 file)
- `src/components/Hero.astro`

### Data Layer (2 files)
- `src/lib/portfolioData.ts` - Add language parameter
- Create `src/data/projects.en.json`, `technologies.en.json`, `universe.en.json`

### Type Definitions
- `src/lib/portfolioData.ts` - Update interfaces if needed