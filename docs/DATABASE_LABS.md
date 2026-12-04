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

All flags default to off. A lab URL is only made available to an authenticated browser session
when its flag is on, its URL is valid, and its health endpoint responds successfully. Production
URLs must use HTTPS. HTTP is accepted only for `localhost` during development.

For local testing, put any local URLs in the git-ignored `.env.local`; never add them to
`.env.example`, source code, or documentation. Postgres and MongoDB studios currently block iframe
embedding with `X-Frame-Options: DENY` / `frame-ancestors 'none'`. Until the studio-side frame
allowlist for `genaisprout.com` is deployed, use the academy's **Open in new tab** fallback.

## Separate deployment enablement checklist

Do not enable a lab publicly until all of these conditions have been reviewed and completed:

- Configure the studio-side `frame-ancestors` allowlist for `genaisprout.com`.
- Add Cloudflare Tunnel routes for the three lab subdomains.
- Implement lab-side protection before allowing access to a public lab URL.
- Decide and implement per-user authentication or Cloudflare Access, persistent rate limiting,
  audit logging, query limits, and history isolation.

Website login alone is **not** a security boundary for a direct lab subdomain. A user can visit a
lab URL directly, outside the academy's authenticated launch flow. The studios must remain
unavailable publicly until the protections above are decided and in place.
