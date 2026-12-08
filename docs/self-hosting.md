# Self-hosting on the DreamHost VPS

The public site is a Next.js app. Pages, projects, and site settings are the TypeScript in `src/content/portfolio.ts`. BioBuild photos are files in `public/media` and are served as static files. There is no CMS, no database, and no upload directory.

The process listens on `127.0.0.1:3001`. Nginx on the same machine is the public entry. Run it as the `portfolio` user from `/srv/christianjwallace/app`. This document does not change DNS.

The contact form posts to `/api/contact` on this Node process. Set `CONTACT_WEBHOOK_URL` and `CONTACT_WEBHOOK_KEY` in `.env` so Tank’s webhook receives messages. Until both are set, the route logs the message and returns 503 so the form shows an error. Optional `NEXT_PUBLIC_BOOKING_URL` shows the “Request a time” button; if unset, the book card links to the message form.

## Layout

| Path                              | What it is                                                     |
| --------------------------------- | -------------------------------------------------------------- |
| `/srv/christianjwallace/app`      | This repo. Build output lives in `.next` here.                 |
| `/srv/christianjwallace/app/.env` | Optional. The app does not read secrets. `PORT` is set by PM2. |

`/srv/christianjwallace/media` was the Payload upload directory. The site does not read it. Leave it in place until you have confirmed nothing else on the machine uses it, then delete it.

MongoDB is no longer used. Stop and disable that service when you are ready. Do not point this app at it.

## Environment

| Name                      | Required       | Purpose                                                                                           |
| ------------------------- | -------------- | ------------------------------------------------------------------------------------------------- |
| `PORT`                    | Yes on the VPS | `3001`. `next start` reads it. PM2 sets it.                                                       |
| `VERCEL_ENV`              | No             | Leave unset. `preview` would noindex the site. Vercel sets this itself. Do not add it on the VPS. |
| `CONTACT_WEBHOOK_URL`     | For delivery   | Webhook URL for contact JSON. Server only.                                                        |
| `CONTACT_WEBHOOK_KEY`     | For delivery   | Bearer token for that webhook. Server only — never `NEXT_PUBLIC_`.                                |
| `NEXT_PUBLIC_BOOKING_URL` | No             | Google Calendar booking page. If unset, book card links to the message form.                      |

These are no longer read. Remove them from `.env` and from the process environment:

| Name                     | Was                                                            |
| ------------------------ | -------------------------------------------------------------- |
| `DATABASE_URI`           | MongoDB connection string.                                     |
| `PAYLOAD_SECRET`         | Payload auth and encryption.                                   |
| `PAYLOAD_MEDIA_DIR`      | Payload upload directory.                                      |
| `NEXT_PUBLIC_SERVER_URL` | Payload server URL. Canonical links in the app are hard-coded. |
| `SEED_ADMIN_EMAIL`       | Admin user for `pnpm migrate:mongo`.                           |
| `SEED_ADMIN_PASSWORD`    | Admin password for that script.                                |

Node 24 is the target runtime. Node 20.9 or newer can build and run the same commands.

## Build and start

From `/srv/christianjwallace/app`, as `portfolio`:

```bash
pnpm install
pnpm build
rm -rf .next/cache/images
pm2 restart christianjwallace
```

Clear `.next/cache/images` after every build that changes files under `public/media`. Next's image optimizer caches by URL; a same-name swap can keep serving old WebP variants until that cache is gone.

There is no migrate step. `pnpm start` is `next start`. It listens on `PORT` (3001 in `ecosystem.config.cjs`).

## PM2

`ecosystem.config.cjs` sets the working directory and port. Start it as `portfolio` so the process is not root:

```bash
sudo -u portfolio -H bash -lc 'cd /srv/christianjwallace/app && pm2 start ecosystem.config.cjs && pm2 save'
```

The app name is `christianjwallace`. After a new build, `pm2 restart christianjwallace`.

If an older PM2 process still has `DATABASE_URI`, `PAYLOAD_SECRET`, or `PAYLOAD_MEDIA_DIR` in its saved environment, delete that process and start it again from `ecosystem.config.cjs` so those variables are gone. `pm2 restart` alone keeps the environment from the previous start.

## Nginx

Proxy the public host to the local process. Do not publish port 3001.

```nginx
server {
  listen 80;
  server_name christianjwallace.com www.christianjwallace.com;

  location / {
    proxy_pass http://127.0.0.1:3001;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
  }
}
```

Terminate TLS in Nginx when the certificate is ready. The canonical origin in the app is `https://christianjwallace.com`.

`client_max_body_size` is no longer needed. The site does not accept uploads.
