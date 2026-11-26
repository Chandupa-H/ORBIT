# AI Usage Documentation

## Tools Used

- **Antigravity AI Coding Assistant**: Used for architectural planning, TypeScript interface design, RTK Query service scaffolding, UI component implementation, and unit test creation.

## Example of Corrected / Modified AI Suggestion

During initial API integration, an early assumption based on the legacy NASA APOD schema treated `url` as a direct `.jpg` image URL and `explanation` as plain text. Inspecting the live response from the replacement endpoint (`https://science.nasa.gov/wp-json/wp/v2/apod-basic`) revealed two breaking differences:

1. `url` can point to the NASA Science HTML article page (`https://science.nasa.gov/image-article/...`), while `hdurl` holds the actual image asset (`https://assets.science.nasa.gov/...jpg`).
2. `explanation`, `credit`, and `copyright` contain raw HTML tags (`<strong>`, `<a href="...">`).

**Correction Applied**: Added `resolveApodImageUrl()` and `stripHtml()` inside `src/features/astronomy/astronomyApi.ts` and `src/utils/html.ts`, and verified the behavior with unit tests in `src/__tests__/apiTransformers.test.ts`.
