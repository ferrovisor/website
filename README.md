# ferrovisor.org

The website of [Ferrovisor](https://ferrovisor.org). Static files in `public/`, served as they are; no build step.
`wrangler.jsonc` tells Cloudflare what to deploy; `public/_headers` sets the response headers on Cloudflare. Preview: `python3 -m http.server -d public`.
