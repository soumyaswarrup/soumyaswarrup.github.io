# The Merge Awards 2026

An awards ceremony for a GitHub repo's year in code review, with a public leaderboard and README badges.

## What's in here

- `index.html`: the whole website (award cards, Review Score, sharing, badge, leaderboard, weekly winners).
- The backend already runs on Supabase (project `merge-awards`):
  - `wrap` function: reads a repo's public 2026 PRs from GitHub, computes awards and the Review Score, caches for 12 hours and adds the repo to the leaderboard.
  - `badge` function: README badge at `https://dutremkveswqyyyrtpia.supabase.co/functions/v1/badge?repo=owner/name`
  - `repos` table: the leaderboard (public read-only).
  - `removal_requests` table: requests from maintainers. To hide a repo, set `hidden = true` on its row in the Supabase table editor.

## Put it online (pick one, all free)

**Netlify Drop (2 minutes, no setup):** go to app.netlify.com/drop, drag this folder onto the page, then sign up to keep the site live. You can rename the site to something like `merge-awards.netlify.app`.

**GitHub Pages:** create a public repo called `merge-awards`, upload `index.html`, then go to Settings → Pages → Deploy from branch → `main` / root. The site appears at `https://<your-username>.github.io/merge-awards/`.

**Vercel:** vercel.com/new → import the GitHub repo above → Deploy.

## Settings

The backend needs one secret, `GITHUB_TOKEN`: a classic GitHub token with no scopes ticked. Change it in Supabase → Edge Functions → Secrets.

Limits: 30 wraps per visitor per hour, and the 200 most recent merged PRs of 2026 per repo.
