# Akintola Sam – portfolio and shop (Netlify + Decap CMS)

A fast static website. The artist manages everything (artworks, prices, stories, photos, logo, bio, social links) at `/admin`, with no coding.

## Folder map
- `index.html`, `css/style.css`, `js/app.js` – the website
- `content/works.json` – all artworks (24 loaded). `content/site.json` – name, contact, bio, social links
- `images/uploads/` – original artwork photos, logo and artist photo (kept at original size)
- `admin/` – the artist's admin panel (`config.yml` defines the form fields)
- `netlify.toml` – hosting settings

## Go live (free) – one time
1. **GitHub:** create a free account and a new repository named `akintola-sam-site`. Upload every file and folder from this project into it (GitHub "Add file → Upload files"; if the upload is too big, upload `images/uploads` in two or three batches).
2. **Edit `admin/config.yml`:** replace `YOUR-GITHUB-USERNAME/akintola-sam-site` with your real repository, and the two `YOUR-SITE` lines with your Netlify address once you have it.
3. **Netlify:** "Add new site → Import an existing project" → choose the GitHub repo. No build command is needed; publish directory is `.` (already set in `netlify.toml`).
4. **Let the artist log in:** create a GitHub OAuth app (GitHub → Settings → Developer settings → OAuth apps). In Netlify, open Site configuration → Access & security → OAuth and install the GitHub provider with the app's Client ID and Secret. Give the artist's GitHub account write access to the repository. Menu names change sometimes, so follow Netlify's current "Authentication providers" page if they differ.
5. **Contact form emails:** in Netlify, Forms → Form notifications → add an email notification so requests reach samuelakintola112@gmail.com.
6. **Test:** open `your-site.netlify.app`, then `your-site.netlify.app/admin/`, log in with GitHub, add an artwork, save, and watch it appear on the site after about a minute.

## How the artist adds an artwork
Admin → Website content → Artworks → "Add artwork": upload the photo, fill in title, category, medium, size, year, price (0 means "Price on request"), available or sold, and the story. Click Publish. To show a Buy now button, paste a Paystack payment-page link into the Paystack field. Drag artworks to reorder: the first six available ones appear in the home-page slideshow.

## Prices, Paystack and currencies
- **Default price:** Admin → Site settings → "Default price in Naira". Any artwork whose own price is 0 uses it. It is currently set to a placeholder of ₦100,000, so change it, or set real prices per artwork, before launch.
- **Paystack (one setup for all paintings):** the "Buy now" button uses each painting's own price from the admin, so the artist never creates a payment link per painting. A small server function (`netlify/functions/pay.js`) reads the price from `content/works.json`, so buyers cannot change it, and sends them to Paystack's secure checkout. One-time setup: in Netlify go to Site configuration → Environment variables → add `PAYSTACK_SECRET_KEY` with the key from Paystack (Settings → API Keys & Webhooks), mark it secret, then redeploy. Use the test key first, then the live key. Never put the key in GitHub or send it to anyone. Buyers can still use "Negotiate or order on WhatsApp".
- **Currency converter:** visitors can switch between NGN, USD, GBP, EUR and CAD in the menu. Converted amounts are marked with ≈ and use free daily rates from ExchangeRate-API (the required credit link is in the footer). Prices stay listed in Naira; check with Paystack whether your account can accept foreign cards and other currencies.

## Good to know
- Images are kept at original size, as requested. Very large images use more of Netlify's free monthly credits when many people visit. If the site gets busy, compress the images later or move them to Cloudinary (Decap supports it).
- The admin sign-in described above works when the site is hosted on Netlify. On another host (including a normal hosting plan) you need a small OAuth service, or a different CMS. The website files themselves work on any host.
- When you buy a domain, add it in Netlify → Domain management, then update `site_url` in `admin/config.yml`.
- Replace the placeholder `Paystack` links and check each artwork's details before launch.
