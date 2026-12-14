# Tung Sahur Surfers

## Deploy on Vercel

Import the GitHub repository with `main` as the production branch and the
repository root as the project root. [The Vercel configuration](vercel.json)
selects the **Other** preset, skips installation, runs `node scripts/build.mjs`,
and publishes only `dist/`. No environment variables are required.

The standalone game uses the mock leaderboard. Video rewards are unavailable
without a hosting platform's ad service.

## Preview locally

Run these commands from the repository root with Node.js 22 or later and Python 3.

```sh
node scripts/build.mjs
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [localhost](http://127.0.0.1:8000/) and click or tap to play.
Rebuild after editing the source files. Each build replaces `dist/`.
