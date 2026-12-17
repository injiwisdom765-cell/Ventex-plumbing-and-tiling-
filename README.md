# Vertex Tiling & Plumbing

Static website for Vertex Tiling & Plumbing.

## Deploy to Cloudflare Pages

### Connect the GitHub repository

1. In the Cloudflare dashboard, open **Workers & Pages** and create a **Pages** project.
2. Connect this GitHub repository and select the `main` branch.
3. Use these build settings:
   - Framework preset: **None**
   - Build command: leave blank
   - Build output directory: `tiling&plumbing`
   - Root directory: leave blank (repository root)
4. Save and deploy. Cloudflare will publish subsequent pushes to `main` automatically.
5. To use a custom domain, open the Pages project’s **Custom domains** settings and add your domain.

The site is plain HTML, CSS, and JavaScript, so it does not need a build command.

### Deploy from a terminal instead

Install Node.js, authenticate Wrangler with `npx wrangler login`, then create the Pages project once:

```sh
npx wrangler pages project create vertex-tiling-and-plumbing
```

Deploy the site files:

```sh
npx wrangler pages deploy "./tiling&plumbing" --project-name=vertex-tiling-and-plumbing
```

### Configure the gallery manager

The admin page lists and deletes uploaded images tagged `vertex-gallery`. Its Cloudinary Admin API credentials and password must stay in Cloudflare:

1. In Cloudflare, open the Pages project’s **Settings → Variables and Secrets** for the **Production** environment.
2. Add these values. Store the API key, API secret, and admin password as encrypted secrets:
   - `CLOUDINARY_CLOUD_NAME` — the Cloudinary cloud name
   - `CLOUDINARY_API_KEY` — from the Cloudinary dashboard
   - `CLOUDINARY_API_SECRET` — from the Cloudinary dashboard
   - `GALLERY_ADMIN_PASSWORD` — a unique password with at least 16 characters
3. Save the settings and redeploy the Pages project.
4. Open `/admin.html`, enter the gallery admin password, and use **Uploaded gallery images** to delete an image.

The manager only deletes images tagged `vertex-gallery`; each deletion asks for confirmation. Cloudinary's search index can take a few seconds to reflect the change. Never put the Cloudinary API secret in the website files or share it in chat.

### Before publishing the admin page

The deletion API checks the password server-side, but the upload widget uses a Cloudinary unsigned preset in the browser. That preset can be used without this page, so restrict it as much as possible and consider replacing it with signed server-side uploads. Cloudflare Access can also protect `/admin.html`.
