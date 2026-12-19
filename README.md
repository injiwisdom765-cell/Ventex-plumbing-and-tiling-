# Vertex Tiling & Plumbing

Static website for Vertex Tiling & Plumbing.

## Deploy to Cloudflare Workers

### Configure the build

1. In the Cloudflare dashboard, open **Workers & Pages** and connect this repository to the `ventex-plumbing-and-tiling` Worker.
2. Set the deploy command to `npx wrangler@latest deploy`.
3. Keep the root directory at the repository root and save the settings.
4. To use a custom domain, open the Worker’s **Settings → Domains & Routes** settings.

Wrangler reads `wrangler.jsonc` and deploys the static files from `tiling-and-plumbing/`.
The Worker entrypoint (`worker.js`) routes `/api/gallery` requests to the existing gallery handler in `functions/api/gallery.js` (GET lists images; DELETE removes one); all other requests are served from the static assets.

### Deploy from a terminal instead

Install Node.js, authenticate Wrangler with `npx wrangler login`, then deploy:

```sh
npx wrangler@latest deploy
```

### Configure the gallery manager

The admin page lists and deletes uploaded images tagged `vertex-gallery`. Its Cloudinary Admin API credentials and password must stay in Cloudflare:

1. In Cloudflare, open the Worker’s **Settings → Variables and Secrets**.
2. Add these values. Store the API key, API secret, and admin password as encrypted secrets:
   - `CLOUDINARY_CLOUD_NAME` — the Cloudinary cloud name
   - `CLOUDINARY_API_KEY` — from the Cloudinary dashboard
   - `CLOUDINARY_API_SECRET` — from the Cloudinary dashboard
   - `GALLERY_ADMIN_PASSWORD` — a unique password with at least 16 characters
3. Save the settings and redeploy the Worker.
4. Open `/admin.html`, enter the gallery admin password, and use **Uploaded gallery images** to delete an image.

The manager only deletes images tagged `vertex-gallery`; each deletion asks for confirmation. Cloudinary's search index can take a few seconds to reflect the change. Never put the Cloudinary API secret in the website files or share it in chat.

### Before publishing the admin page

The deletion API checks the password server-side, but the upload widget uses a Cloudinary unsigned preset in the browser. That preset can be used without this page, so restrict it as much as possible and consider replacing it with signed server-side uploads. Cloudflare Access can also protect `/admin.html`.
