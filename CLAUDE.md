# CLAUDE.md — IMOS Live Frontend

IMOS Live is a geospatial oceanography visualization platform rendering real-time ocean data (SST, currents, wave buoys, moorings) on an interactive Mapbox map with WebGL-accelerated particle animations.

## Before You Write Code

Before creating a new hook, utility function, or UI component, check `src/hooks/`, `src/utils/`, and `src/components/` for an existing one that covers the need. Only create new ones if nothing suitable exists.

## Code Conventions

### TypeScript

- Prefer `type` over `interface`
- Prefer named exports (`export const`) over `export default`

### Function Style

Use regular functions for all named, exported declarations. Reserve arrow functions for inline/anonymous usage (callbacks, `useCallback`, `useMemo`, event handlers).

- **Components** — `export function Foo() { ... }`
- **Hooks** — `export function useFoo() { ... }`
- **Utils** — `export function foo() { ... }`

### Comments

Keep comments simple, short and easy to understand — say what or why in a line or two. No long explanatory paragraphs.

### Components

When creating a UI component, also create a Storybook story alongside it (`MyComponent.tsx` → `MyComponent.stories.tsx`). Each story should include:

- A default state
- One variant example (if applicable)

When you need a button, use the `Button` component from `@/components/Button` instead of a raw `<button>` element.

### Styling

Use the `cn` utility from `@/utils` to merge Tailwind classes:

```tsx
import { cn } from '@/utils';
<div className={cn('base-styles', conditionalClass, className)} />;
```

### State Management

- UI state lives in `src/store/useMapUIStore.ts` and is synced to URL query params
- Don't store server data in Zustand — that belongs in React Query cache

### Data Fetching

- Use React Query for all remote data fetching — never `useEffect` + fetch combos
- Don't call Axios directly in components
- Use `enabled` for conditional fetching, not manual guards inside `queryFn`
- Global `staleTime`/`gcTime` defaults are in `src/api/queryClient.ts` — only override per-query when the query has different caching needs
- Axios instances live in `src/api/` — reuse existing ones where possible; if a new instance is needed, add it there

## Products & Map Layers

Products are defined across three sibling files in `src/constants/` — never hardcode any of the following elsewhere:

| File          | What it owns                                                                                                                                                           |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `products.ts` | `PRODUCT` slugs and `PRODUCTS[slug] = { name, layerId, sourceId, variables?, description, portalLink }`; also `TILES_GROUP` and `MAX_VECTOR_SPEED`                     |
| `legends.ts`  | `PRODUCTLEGENDS[slug]` — legend config (label, scale type, min/max range, optional scale tick values, and a `colorKey`) consumed by the sidebar UI and the layer hooks |
| `colors.ts`   | `COLOR_OPTIONS` — the named palettes a legend's `colorKey` indexes into                                                                                                |

`buildProductPalette` (`src/helpers/buildProductPalette.ts`) converts a legend into the `ColorPalette` the WebGL layer uploads as its color-ramp texture.

Each product is visualized via a layer hook in `src/hooks/layers/`:

- `useParticleAtlasLayer` — GSLA Ocean Geostrophic Current (WebGL particle animation)
- `useScalarAtlasLayer` — used by all four scalar tiles products: GSLA Anomaly Sea Levels, Marine Heatwave SST Mosaic, SSTA Mosaic, and MCS Category (WebGL atlas scalar overlay)
- `useUnclusteredSiteLayer` — shared by the clustered-point **site products** (Wave Buoys, Mooring Timeseries Realtime, Estuarine & Coastal Water Quality). Parameterized by `product`, the by-date/latest fetch fns, the unclustered layer ID, and an optional per-product unclustered paint config. Every product writes its sites to one shared clustered source (`SITE_CLUSTER_SOURCE_ID`), so nearby sites of any product group into the same cluster; `useSiteClusterLayer` + `useSiteClusterEventHandler` draw the shared cluster circle/label and handle cluster clicks. Paired with `useSiteUnclusteredLayerEventHandler` (hover/click/selection), which wraps the per-interaction hooks in `src/hooks/layers/siteLayers/` and is keyed by `product` for product-specific bits like the hover-popup label

When adding a new product, touch these files in order:

1. **`src/constants/products.ts`** — add an entry to `PRODUCT` and `PRODUCTS` (with `layerId`/`sourceId` plus the user-facing `description` and `portalLink` — this is the single source of truth for product copy); if it's a scalar/particle tiles product, also add the slug to `TILES_GROUP`
2. **`src/constants/legends.ts`** — add a `PRODUCTLEGENDS` entry whose `colorKey` selects a palette from `COLOR_OPTIONS` in `src/constants/colors.ts`
3. **`src/hooks/layers/`** — wire the layer:
   - **Tiles products** (scalar/particle) — create a dedicated `use<ProductName>Layer.ts` that calls `createScalarAtlasLayer` / `createParticleAtlasLayer`, reusing `useMapboxLayerSetup` (init lifecycle) and `useDidMountEffect` (re-fetch on date change).
   - **Site products** (clustered points like wave buoys & moorings) — don't write a new hook. Register the shared `useUnclusteredSiteLayer` + `useSiteUnclusteredLayerEventHandler`, both parameterized by `product`/fetch fns/unclustered layer ID (these reuse `useMapboxLayerVisibility` for show/hide), add the product to `SITE_GROUP` and to the enabled check of `useSiteClusterLayer`/`useSiteClusterEventHandler` in `MapComponent`. Add the product's unclustered layer ID and its unclustered point styling to `src/constants/layers.ts`. Clusters are shared, so don't add per-product cluster layers.
4. **`src/components/MapComponent/MapComponent.tsx`** — register the hook(s)
5. **`src/components/MainSidebar/products.tsx`** — add an entry to `featuredPresentation` with the sidebar-only presentation (`product`, display `title`, `image`); the icon comes from `PRODUCT_ICONS`; `featuredDataset` is derived from it, pulling `description`/`portalLink`/`layerId` from `PRODUCTS` — don't restate those here
6. **`src/pages/Map.tsx`** — add the product to `LAYERS_INDICATOR_PRODUCTS` for the `LayersIndicator`
7. **`src/components/Icons/productIcons.ts`** — add the product's icon to `PRODUCT_ICONS`; the sidebar, `LayersIndicator`, hover popup and click popup all read it (typed, so a missing entry fails the build)
8. **`src/components/PopupContent/pointRows.tsx`** — tiles products only: add a `POINT_ROW_BUILDERS` entry that turns the product's point response into the click-popup rows (reuse `scalarRows` for plain scalar values)

Layer IDs, paint/layout config and `LAYERS_ORDER` all live in `src/constants/layers.ts`. Always add layers to the map via `addLayerInOrder` (not Mapbox's `addLayer` directly) — and register the new layer's ID in `LAYERS_ORDER`, where the last entry is the top-most layer.

## E2E Tests

Playwright specs live in `e2e/`, one file per feature (`oceanCurrent.spec.ts`, `siteProducts.spec.ts`, ...). Unit tests are colocated in `src/` (Vitest).

- E2E tests only use mocked APIs, never the real one. Import `test`/`expect` from `e2e/fixtures.ts`: its auto fixture installs the site and tiles mocks and the page clock for every test.
- Mocks live in `e2e/utils/` (`mockSiteApi.ts`, `mockTilesApi.ts`). When the app calls a new or renamed endpoint, update the mock there, not in the spec.
- Reuse the page helpers in `e2e/utils/` (`mapComponent`, `sidebarComponent`, `dateSlider`, `atlasLayer`) and `productEnabledURL()` from `constants.ts` before writing new ones.
- Wait on app state (`expect.poll`, `waitForStable`), not `waitForTimeout`.
- CI (`.github/workflows/playwright.yml`) builds with `VITE_AUTOMATED_TEST_RUNNING=true` into `dist-e2e/` and serves it with `vite preview`. Locally, `pnpm test:e2e` uses the dev server.

## Performance

- Memoize Mapbox layer objects with `useMemo` in layer hooks — passing new objects on every render causes unnecessary layer re-registration
- Use `useRAFDFn` from `@/hooks` for high-frequency event handlers (drag, resize, slider interactions)
- Use `useShallow` from Zustand when subscribing to multiple state slices to avoid unnecessary re-renders

## WebGL Particle Engine

`src/AtlasRenderingSystem/layers/ParticlesAtlasField.ts` and `src/AtlasRenderingSystem/webgl/particlesShader.ts` implement the ping-pong texture particle system — be cautious modifying them. Particle settings (count, speed, fade, size) are configurable via `src/AtlasRenderingSystem/config/particleConfig.ts`. The atlas renderer is a self-contained package, driven only through its public factories `createScalarAtlasLayer` / `createParticleAtlasLayer` (`src/AtlasRenderingSystem/index.ts`) — the `use*AtlasLayer` hooks are the host-app glue around them; see `src/AtlasRenderingSystem/README.md` for its full architecture and API.
