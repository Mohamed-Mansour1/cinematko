# Cinematko complete cinema experience upgrade

This patch updates the existing full-stack project. It includes the previous visual upgrade, so it can also be applied to the original GitHub clone. It does not contain a .env, node_modules, package-lock changes, database exports, or personal credentials.

## Apply the update

Stop running backend and frontend servers with Ctrl+C in their terminals. Extract the ZIP contents into the existing Cinematko project root, which already contains backend and frontend. Accept replacing the listed source files.

In the existing backend folder, run:

```powershell
npm test
npm run seed
npm start
```

The seed inserts missing demonstration records and creates upcoming screenings for the next seven days. It does not reset existing users, bookings, reviews, movie descriptions, prices, or reserved seats; it fills missing demo cast data. To refresh screenings later, rerun npm run seed. New demo screenings have 80 seats; existing screenings retain their original seat layouts and prices. No database migration or reinstall is required for an existing installation. If starting with an empty database or a fresh clone, use README setup.

In a second terminal at frontend, run npm run dev. Open the Vite Local URL, usually http://localhost:5173.

## What changed

- API catalog GET /movies and GET /movies/:id add averageRating (null when unrated) and reviewCount calculated using a Review aggregation.
- Optional cast and trailerUrl on Movie; optional imageUrl on Cinema. The admin CRUD forms accept these fields, with server-side HTTP(S) URL validation. A supplied poster/image URL has priority over local demo artwork.
- Eight fictional films and two fictional locations, with original generated artwork; all movie/cinema records are retrieved from the MongoDB API.
- Motion poster teasers are five-second silent animations based on original artwork, not actual movie footage. External trailer URL links can be set by an administrator.
- Showtimes support filtering by cinema plus movie, and a date-selector strip on movie pages.
- Reviews show rating distribution, sorting, live audience score updates, and existing owner-only edit/delete. Multiple reviews per user per movie remain supported.
- Seat picker includes aisle, seat states, live totals and booking summary. Existing transaction-based booking and cancellation logic is unchanged.

## Tests

- Backend npm test: eight tests passed, including three added tests for seed scheduling/insert-only safety, calculated rating summaries, and optional metadata.
- Frontend npm run build: passed.
- Browser checks using simulated API responses: eight posters, rating/genre filtering, trailer controls, reviews create/edit/delete, seat selection/reserved seats/booking confirmation, cinema images and cinema-filtered showtimes, and mobile layout. These browser simulations do not write to MongoDB.
- The integration suite was updated with rating aggregation, URL validation and cinema filter assertions. Running it requires TEST_MONGODB_URI for a separate temporary database. It has not been run against the user's Atlas cluster. Run the application and verify on the actual database before the demo.

## Original artwork and prompts

All custom concept images were generated with the built-in ImageGen tool and encoded as WebP. Teaser MP4s are silent motion poster derivatives created with FFmpeg. They are illustrative assets, not real films, cast credits or venue photographs. Final paths are under frontend/src/assets/ and frontend/src/assets/teasers/.

New artwork prompts:
- sandstorm-protocol.webp: Original tall 2:3 photorealistic blockbuster movie poster artwork, fictional action adventure Sandstorm Protocol: a rugged desert rally vehicle racing across a vast amber sandstorm, silhouette of a driver seen through dusty windshield, rust red and ochre, high contrast cinematic visual. No text logos or watermark.
- the-glass-city.webp: Original tall 2:3 photorealistic movie poster for fictional sci-fi mystery The Glass City: a lone woman in a black raincoat standing before an immense futuristic glass metropolis at blue hour, reflections and fractured light, silver blue neon, tension and scale. No text, titles, logos or watermark.
- echoes-of-alexandria.webp: Original vertical 2:3 photorealistic film poster for fictional Egyptian drama Echoes of Alexandria: elderly man and young adult woman in profile on Alexandria's seaside promenade, Mediterranean horizon, nostalgic warm late afternoon sunlight and windswept palms, vintage cinematic film color. No words, lettering, titles or logos.
- little-wings.webp: Original vertical 2:3 movie key art for fictional animated family adventure Little Wings: charming small golden bird soaring over a green mountain meadow and cloud-covered valley, vibrant turquoise sky, lush richly detailed stylized 3D animation, whimsical uplifting atmosphere. No text, titles, logo or watermark. Original character design.
- a-table-for-two.webp: Original vertical 2:3 photorealistic romantic comedy film artwork for fictional Egyptian feature A Table for Two: a young adult couple laughing across a cozy outdoor bistro table under fairy lights on a warm Cairo evening, soft amber color, lush plants, cinematic natural photography. No text, titles, logos or watermark.
- cinema-downtown.webp: Landscape 3:2 realistic architecture photograph for fictional cinema listing: contemporary premium city cinema lobby in Cairo, illuminated ticket counter, black marble, gold trim, plush red sofas, warm light and polished floor, no recognizable brands, no readable signs, no people, no watermark.
- cinema-marina.webp: Landscape 3:2 photoreal architecture image for fictional coastal cinema in Alexandria: modern stylish cinema entrance in waterfront shopping center, broad glass facade with blue dusk sea visible outside, warm amber interior lights and contemporary seating, no brand names, no words, no watermark.

The previous visual-upgrade artwork for cinema-hero.webp, beyond-the-nile.webp, midnight-in-cairo.webp and the-last-orbit.webp is also included.

## GitHub

Apply the ZIP to the existing Git clone after confirming a clean working tree and pulling the latest commit. It was prepared against main commit 1c3807d; if a teammate has changed the files since then, compare changes before replacing them. Stage README.md, backend, frontend and docs, inspect the staged filename list, then commit and push. Never stage a real .env file. The database is configured separately via Atlas.
