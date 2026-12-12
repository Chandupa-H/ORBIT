# ORBIT – Space Discovery

**Explore Beyond Earth.**

ORBIT is a cross-platform space and astronomy discovery mobile application built with Expo, React Native, TypeScript, and Redux Toolkit.

## Features

- **Authentication & Secure Session Persistence**: Login and registration powered by DummyJSON with React Hook Form + Yup validation and encrypted token storage via `expo-secure-store` (iOS Keychain / Android Keystore).
- **Infinite-Scroll Home Feed**: Edge-to-edge social discovery feed with a Reanimated collapsible ORBIT header, interleaving NASA Astronomy Pictures of the Day (APOD), Spaceflight News (spread across publishers to prevent clumping), upcoming rocket launches, and NASA deep-space photography.
- **Explore Hub**: Live debounced search, category cards, dynamic source circles with official agency and publisher logos, and horizontal carousels for Astronomy, Space News, Rocket Launches (Upcoming & History), Missions & Events, NASA Image Library, and Near-Earth Asteroids (NeoWs).
- **Universal Details, Share & Deep Linking**: Every discovery resolves by `(provider, type, id)` via `orbit://item/<provider>/<type>/<id>` for both cold-start and warm-start deep links and native sharing.
- **Favourites Persistence & Reanimated Micro-Interactions**: Animated spring favourite buttons on every feed post, carousel card, and Details screen, persisted across restarts with AsyncStorage.
- **Dark & Light Mode**: Full theme switching (from Home or Profile) persisted across restarts via AsyncStorage.
- **Persistent Network Caching**: Custom AsyncStorage-backed RTK Query base query serving fresh cached responses within TTL and falling back to stale cache when offline or rate-limited.

## Tech Stack

- **Framework**: Expo (SDK 58) + React Native + TypeScript (strict)
- **Navigation**: Expo Router (file-based typed routes)
- **State & API**: Redux Toolkit + RTK Query
- **Animations**: React Native Reanimated
- **Forms & Validation**: React Hook Form + Yup
- **Storage**: `expo-secure-store` (auth tokens) + `@react-native-async-storage/async-storage` (favourites, theme, network cache)
- **Icons**: Feather Icons (`@expo/vector-icons/Feather`)
- **Testing**: Jest + `jest-expo`

## Folder Structure

```text
src/
  app/                      # Expo Router screens & layouts
    _layout.tsx             # Root providers, session/favourites hydration, deep-link listener
    index.tsx               # Animated splash & auth gate
    (auth)/                 # Login & Registration stack
    (tabs)/                 # Bottom tabs: home, explore, favourites, profile
    item/[provider]/[type]/[id].tsx  # Universal ID-based Details & Deep Link screen
  components/
    cards/                  # FeedPost, ApodHeroCard, NewsCard, LaunchCard
    common/                 # OrbitButton, OrbitCard, OrbitInput, FavouriteButton, StateView, etc.
  features/                 # Feature-based RTK Query APIs, slices, types & validation
    asteroids/              # NASA NeoWs API
    astronomy/              # NASA APOD replacement API
    auth/                   # DummyJSON auth API, authSlice, Yup schemas
    favourites/             # favouritesSlice & AsyncStorage persistence
    images/                 # NASA Image and Video Library API
    launches/               # Launch Library 2.3.0 API
    news/                   # Spaceflight News API v4
  storage/                  # secureTokenStorage.ts & apiCache.ts
  store/                    # Redux Toolkit store & typed hooks
  theme/                    # colors, spacing, typography, theme, ThemeContext
  types/                    # Shared domain types
  utils/                    # deepLink, format, html, sourceLogos
  __tests__/                # Jest unit tests
```

## API Integrations

1. **NASA APOD (Replacement WordPress REST API)**: `https://science.nasa.gov/wp-json/wp/v2/apod-basic`
2. **Spaceflight News API (SNAPI v4)**: `https://api.spaceflightnewsapi.net/v4/`
3. **Launch Library 2 (v2.3.0)**: `https://ll.thespacedevs.com/2.3.0/`
4. **NASA Image and Video Library**: `https://images-api.nasa.gov/`
5. **NASA NeoWs**: `https://api.nasa.gov/neo/rest/v1/` (uses `EXPO_PUBLIC_NASA_API_KEY` or `DEMO_KEY`)
6. **DummyJSON Auth**: `https://dummyjson.com/auth/login`

## Key Decisions

1. **Redux Toolkit + RTK Query with Persistent Disk Caching**:
   I chose RTK Query over manual `createAsyncThunk` reducers so server state (caching, loading, error states, deduplicated pagination via `serializeQueryArgs` + `merge`) stays separate from client state (`authSlice`, `favouritesSlice`). Wrapping `fetchBaseQuery` with an AsyncStorage-backed TTL cache (`src/storage/apiCache.ts`) preserves responses across restarts, enables offline fallback, and respects Launch Library 2's 15 req/hr unauthenticated rate limit.
2. **Feature-Based Architecture & Typed Expo Router**:
   Code is organized by domain (`src/features/auth`, `astronomy`, `news`, `launches`, `images`, `asteroids`, `favourites`), keeping API definitions, slices, and types colocated while `src/app/` holds only route files. All navigation parameters are strictly typed.
3. **ID-Based Deep Linking (`orbit://item/<provider>/<type>/<id>`)**:
   Instead of passing serialized objects through navigation params, every card and share link uses a stable `(provider, type, id)` tuple. In `src/app/_layout.tsx`, `Linking.getInitialURL()` (cold start) and `Linking.addEventListener('url', ...)` (warm start) parse incoming `orbit://` URLs and push `/item/[provider]/[type]/[id]`, where the Details screen fetches its own data via RTK Query and handles invalid/unavailable IDs gracefully.
4. **NASA APOD Replacement API & Feed Diversity**:
   Because NASA's legacy `api.nasa.gov/planetary/apod` endpoint is being retired, ORBIT integrates the replacement WordPress REST endpoint (`science.nasa.gov/wp-json/wp/v2/apod-basic`) with HTML sanitization (`stripHtml`) and `hdurl` image resolution. On Home, `spreadByPublisher()` round-robins articles across news sites while paginating News, APOD, and NASA Images together so deep scrolling stays varied.

## Setup & Verification

```bash
npm install
npx expo start          # Mobile & Web dev server
npm run web             # Web only
```

```bash
npx expo lint           # ESLint check
npx tsc --noEmit        # TypeScript check
npm test                # Jest unit tests
```
