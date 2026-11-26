# ORBIT – Space Discovery

**Explore Beyond Earth.**

ORBIT is a cross-platform space and astronomy discovery mobile application built for **IN3210 Mobile Applications Development** at the University of Moratuwa.

## Features

- **Authentication & Session Persistence**: Login and registration powered by DummyJSON with React Hook Form + Yup validation and encrypted token storage via `expo-secure-store`.
- **Home Discovery**: Personalized greeting, NASA Astronomy Picture of the Day (APOD) hero card, latest Spaceflight News, and upcoming rocket launches.
- **Explore Hub**: Multi-category discovery across Space News (with debounced search and deduplicated pagination), Rocket Launches (Upcoming & History), Astronomy (APOD archive), Missions & Events, NASA Image Library, and Near-Earth Asteroids (NeoWs).
- **Universal Details & Deep Linking**: Every item resolves by `(provider, type, id)` via `orbit://item/<provider>/<type>/<id>` for both cold-start and warm-start deep links and native sharing.
- **Favourites Persistence**: Save and filter discoveries across NASA, SNAPI, and Launch Library 2 with AsyncStorage persistence.

## Tech Stack

- **Framework**: Expo (SDK 58) + React Native + TypeScript (strict)
- **Navigation**: Expo Router (file-based typed routes)
- **State & API**: Redux Toolkit + RTK Query
- **Forms & Validation**: React Hook Form + Yup
- **Storage**: `expo-secure-store` (auth tokens) + `@react-native-async-storage/async-storage` (favourites)
- **Icons**: Feather Icons (`@expo/vector-icons/Feather`)
- **Testing**: Jest + `jest-expo`

## API Integrations

1. **NASA APOD (Replacement WordPress REST API)**: `https://science.nasa.gov/wp-json/wp/v2/apod-basic`
2. **Spaceflight News API (SNAPI v4)**: `https://api.spaceflightnewsapi.net/v4/`
3. **Launch Library 2 (v2.3.0)**: `https://ll.thespacedevs.com/2.3.0/`
4. **NASA Image and Video Library**: `https://images-api.nasa.gov/`
5. **NASA NeoWs**: `https://api.nasa.gov/neo/rest/v1/` (uses `EXPO_PUBLIC_NASA_API_KEY` or `DEMO_KEY`)
6. **DummyJSON Auth**: `https://dummyjson.com/auth/login`

## Key Technical Decisions

1. **RTK Query for Server State**: Eliminates manual loading/error/caching boilerplate and enforces a 10-minute cache (`keepUnusedDataFor: 600`) on Launch Library 2 to respect its 15 req/hr unauthenticated rate limit.
2. **ID-Based Deep-Linkable Details Route**: Navigation passes only `(provider, type, id)` via `/item/[provider]/[type]/[id]` rather than serialized objects, ensuring `orbit://item/...` links work identically on cold start and in-app navigation.
3. **NASA APOD Replacement Endpoint**: Built against `science.nasa.gov/wp-json/wp/v2/apod-basic` instead of the retiring legacy `api.nasa.gov/planetary/apod` endpoint, with HTML sanitization and `hdurl` image resolution.

## Setup

```bash
npm install
npx expo start
```

### Verification Commands

```bash
npx expo lint
npx tsc --noEmit
npm test
```
