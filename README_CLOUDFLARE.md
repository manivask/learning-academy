# Cloudflare deployment for GenAI Sprout

## Deployment model

This app stays on the Linux home server and is published through a remotely managed
Cloudflare Tunnel. The app uses Next.js server rendering, API routes, NextAuth, bcrypt, and
Prisma's Node.js PostgreSQL client. Do not deploy it as a static Cloudflare Pages site:
that would omit the server features used by login, signup, support requests, agent replies,
and the admin dashboard. Cloudflare's archived `@cloudflare/next-on-pages` adapter is
Edge-only and is not used here.

The existing Docker startup remains responsible for syncing Prisma with `prisma db push`
and starting the app on port `5023`. `docker-compose.cloudflare.yml` adds only the
Cloudflare Tunnel connector.

## 1. Prepare the home server

1. Push the repository to GitHub and pull it onto the Linux server under
   `/apps/learning-academy`.
2. Create the production environment file:

   ```sh
   cd /apps/learning-academy
   cp .env.example .env
   ```

3. Generate a strong secret and set it in `.env`:

   ```sh
   openssl rand -base64 32
   ```

   Set `NEXTAUTH_SECRET` to the generated value and keep `.env` private. Set
   `NEXTAUTH_URL="https://genaisprout.com"`. The checked-in `.env.example` contains
   placeholders, not credentials.
4. Choose the PostgreSQL connection. The example uses the Compose PostgreSQL service.
   To use Neon, Supabase, or another external PostgreSQL provider, set `DATABASE_URL`
   to that provider's connection string and ensure SSL is enabled when required.
5. If using an external database, install dependencies on the server and sync the schema
   once before first startup:

   ```sh
   npm ci
   npx prisma db push
   ```

   Run this command with the same `DATABASE_URL` that the app will use. The normal Docker
   entrypoint is unchanged and will continue its existing `prisma db push` startup sync.

## 2. Create the Cloudflare Tunnel

1. In Cloudflare, add `genaisprout.com` to the account and activate the zone at the
   registrar if it is not already active.
2. Open **Cloudflare Dashboard → Zero Trust → Networks → Tunnels → Create a tunnel**.
   Choose the Cloudflared Docker connector and copy its tunnel token.
3. In `/apps/learning-academy/.env`, set:

   ```dotenv
   CLOUDFLARE_TUNNEL_TOKEN="paste-the-token-from-cloudflare"
   ```

   Do not commit this token.
4. In the tunnel's public-hostname configuration, add:

   | Hostname | Service |
   | --- | --- |
   | `genaisprout.com` | `http://learning-academy:5023` |
   | `www.genaisprout.com` | `http://learning-academy:5023` |

   Cloudflare creates the tunnel DNS routes for these hostnames. The connector reaches
   the app over the existing Docker network; no inbound router port forwarding is needed.
5. Optionally create a Cloudflare Single Redirect matching hostname
   `www.genaisprout.com` and redirecting to `https://genaisprout.com`, preserving the path
   and query string.
6. In **SSL/TLS → Overview**, enable HTTPS at the Cloudflare edge. Tunnel connections are
   outbound and encrypted. The tunnel's service URL above is HTTP on the private Docker
   network; use **Full (strict)** only if you configure a valid HTTPS certificate at the
   tunnel origin as well.

## 3. Start the app and tunnel

The existing Docker port mapping remains `5023:5023`. From the app directory, start the
existing services with the Cloudflare connector overlay:

```sh
docker compose -f docker-compose.yml -f docker-compose.cloudflare.yml up -d --build
docker compose -f docker-compose.yml -f docker-compose.cloudflare.yml ps
docker compose -f docker-compose.yml -f docker-compose.cloudflare.yml logs -f cloudflared
```

Keep inbound port `5023` closed at the router/firewall so public traffic uses the tunnel.
For deployments without Cloudflare Tunnel, the original command remains:

```sh
docker compose up -d --build
```

## 4. Verify

1. Confirm the tunnel connector is Healthy in **Zero Trust → Networks → Tunnels**.
2. Test `https://genaisprout.com` and `https://www.genaisprout.com`.
3. Test `/login`, `/signup`, `/contact`, a submitted support request, agent replies, and
   `/admin` using the existing app accounts and permissions.
4. Confirm `https://genaisprout.com/sitemap.xml` and
   `https://genaisprout.com/robots.txt` return successfully.

The sitemap and robots file use the production canonical domain. Security response headers
are configured in `next.config.mjs`; Cloudflare Pages `_headers` and `_redirects` files are
not used by this Docker/Tunnel deployment.
