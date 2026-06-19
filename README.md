# California Strong Athletics — Website

Static marketing site for California Strong Athletics (Concord, CA), deployed on Netlify.

## Structure
- `index.html` — homepage
- `pages/` — all interior pages (about, programs, coaches, camps, events, membership, etc.)
- `css/` — stylesheets (including Atlas chatbot styles)
- `js/` — scripts (class finder, Atlas chatbot widget)
- `images/` — photos, logo, Atlas assets (includes the Atlas handstand video)
- `netlify.toml`, `_headers`, `robots.txt`, `sitemap.xml` — deploy & SEO config
- `404.html` — custom not-found page

## Deploy (Netlify)
This is a static site — no build step required.
1. Create a new repository on GitHub and upload these files (or push this folder).
2. In Netlify: **Add new site → Import an existing project** and connect the repo.
3. Build command: *(none)* · Publish directory: `/` (root). `netlify.toml` is already included.

## Recent fixes
- Customer Portal link corrected to `https://portal.iclasspro.com/csagymnastics` on the Camps, Events, and Camps & Events pages (previously pointed to a dead `app.iclasspro.com` URL).

## Booking (iClassPro)
All booking/registration runs through iClassPro under the `csagymnastics` account:
- Customer Portal: https://portal.iclasspro.com/csagymnastics
- Camps: `/csagymnastics/camps/1` · Open Gym: `/csagymnastics/camps/4` · Parents Night Out: `/csagymnastics/camps/2`
- Class Finder generates `/csagymnastics/classes?...` links by age/gender.

> Note: Open Gym shows no sessions until they're scheduled in iClassPro — this is managed in iClassPro, not in the site code.
