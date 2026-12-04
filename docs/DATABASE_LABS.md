# Database Labs

The academy provides discovery pages and authenticated launch links for three separately hosted,
read-only practice studios. The studios are not part of this application and are not deployed by
changes to this repository.

## Environment

Set these server-only variables in the academy deployment:

| Variable | Default | Purpose |
| --- | --- | --- |
| `ORACLE_LAB_ENABLED` | `false` | Enable the Oracle lab launch flow |
| `ORACLE_LAB_URL` | `https://oracle-lab.genaisprout.com` | Oracle studio base URL |
| `POSTGRES_LAB_ENABLED` | `false` | Enable the Postgres lab launch flow |
| `POSTGRES_LAB_URL` | `https://postgres-lab.genaisprout.com` | Postgres studio base URL |
| `MONGODB_LAB_ENABLED` | `false` | Enable the MongoDB lab launch flow |
| `MONGODB_LAB_URL` | `https://mongodb-lab.genaisprout.com` | MongoDB studio base URL |
| `LAB_LAUNCH_SECRET` | Not set | Shared server-only HMAC signing secret, at least 32 characters |

All flags default to off. A lab URL is only made available to an authenticated browser session
when its flag is on, its URL is valid, and its health endpoint responds successfully. Production
URLs must use HTTPS. HTTP is accepted only for `localhost` during development.

### Signed launch flow

The authenticated academy console requests a fresh launch URL from
`GET /api/labs/[slug]/launch-token` when it loads, reloads, or opens the lab in a new tab. The
route fails closed if the user is not signed in, the lab is disabled or unavailable, the URL is
misconfigured, or `LAB_LAUNCH_SECRET` is missing or shorter than 32 characters. Successful API
responses are marked `Cache-Control: no-store`.

The academy signs a short-lived HS256 JWT with Node's standard crypto library. The JWT has issuer
`genaisprout.com`, audience `<slug>-lab`, the signed-in user's ID and role, an issue time, a unique
UUID, and an expiry five minutes after issuance. The academy sends it to the studio at
`/auth/launch?token=...`. Keep `LAB_LAUNCH_SECRET` server-only, use a cryptographically random
value, and configure the same value in the academy and each studio's server environment. Never
put the real secret in `.env.example`, source control, or client code.

For local testing, put any local URLs in the git-ignored `.env.local`; never add them to
`.env.example`, source code, or documentation. Postgres and MongoDB studios currently block iframe
embedding with `X-Frame-Options: DENY` / `frame-ancestors 'none'`. Until the studio-side frame
allowlist for `genaisprout.com` is deployed, use the academy's **Open in new tab** fallback.

## Separate deployment enablement checklist

Do not enable a lab publicly until all of these conditions have been reviewed and completed:

- Configure the studio-side `frame-ancestors` allowlist for `genaisprout.com`.
- Add Cloudflare Tunnel routes for the three lab subdomains.
- Implement the matching HS256 verification contract in each studio: verify the signature with
  the shared `LAB_LAUNCH_SECRET`, issuer `genaisprout.com`, lab-specific audience, expiry, issue
  time, subject, role, and one-time/replay policy for `jti`.
- Provision the shared launch secret securely in the academy and studio environments; never
  commit or expose it to browsers.
- Implement lab-side protection before allowing access to a public lab URL.
- Decide and implement per-user authentication or Cloudflare Access, persistent rate limiting,
  audit logging, query limits, and history isolation.

Website login alone is **not** a security boundary for a direct lab subdomain. A user can visit a
lab URL directly, outside the academy's authenticated launch flow. The studios must remain
unavailable publicly until the protections above are decided and in place.
