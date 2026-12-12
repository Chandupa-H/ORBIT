# AI Usage Documentation

## Tools Used

- **Antigravity AI Coding Assistant**: Used for architectural planning, TypeScript interface design, RTK Query service scaffolding, UI component implementation, theming, and unit test creation.

## Cases Where AI Output Was Corrected or Modified

### 1. NASA APOD Replacement Schema (`url` vs `hdurl` and Raw HTML)
During initial API integration, an early assumption based on the legacy NASA APOD schema treated `url` as a direct `.jpg` image URL and `explanation` as plain text. Inspecting the live JSON response from NASA's replacement endpoint (`https://science.nasa.gov/wp-json/wp/v2/apod-basic`) revealed two breaking differences:

1. `url` can point to the NASA Science HTML article page (`https://science.nasa.gov/image-article/...`), while `hdurl` holds the actual image asset (`https://assets.science.nasa.gov/...jpg`).
2. `explanation`, `credit`, and `copyright` contain raw HTML tags (`<strong>`, `<a href="...">`).

**Correction Applied**: Added `resolveApodImageUrl()` and `stripHtml()` inside `src/features/astronomy/astronomyApi.ts` and `src/utils/html.ts`, and verified the behavior with unit tests in `src/__tests__/apiTransformers.test.ts`.

### 2. Reanimated v4 SharedValue Mutation Under React Compiler
When implementing the animated `FavouriteButton`, the initial AI-generated handler mutated `scale.value = withSequence(...)` directly, which failed Expo SDK 58's React Compiler ESLint rule (`react-hooks/immutability`).

**Correction Applied**: Replaced direct `.value` assignment with Reanimated v4's React Compiler-safe `scale.set(withSequence(...))` API in `src/components/common/FavouriteButton.tsx` and `src/components/cards/FeedPost.tsx`.

### 3. Home Feed Infinite-Scroll Diversity & Explore Layout
An earlier Home feed layout used horizontal carousels and only paginated Spaceflight News on infinite scroll, causing deeper scrolling to display clusters of consecutive NASA press releases. Additionally, the initial dark-mode styling wrapped the transparent ORBIT logo in a white background box.

**Correction Applied**: Redesigned Home into an edge-to-edge vertical feed (`FeedPost`), removed the unnecessary dark-mode background box behind the transparent logo, added `spreadByPublisher()` to round-robin news sources, and paginated APOD and NASA Images alongside Space News.
