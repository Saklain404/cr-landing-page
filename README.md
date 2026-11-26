# Corp Assets — corporate website

Static, dependency-free site (HTML + CSS + vanilla JS). No build step.

## Run locally
    python3 -m http.server 8000     # then open http://localhost:8000

## Deploy
Upload the folder as-is to any static host (Netlify, Vercel, Cloudflare Pages, S3, cPanel).

## Structure
    index.html                 all sections, SEO meta, JSON-LD
    assets/css/styles.css      design tokens (top of file) + components
    assets/js/main.js          header, mobile nav, tabs, reveals, partner filter, form
    assets/img/brand/          logo (from company profile), light logo, favicons
    assets/img/partners/       partner logos (extracted from company profile)
    assets/img/team/           Managing Director photo (from company profile)
    assets/img/photos/         photography (WebP, 800w/1600w)

## Before going live
- **Contact form:** with no `FORM_ENDPOINT` set (in `assets/js/main.js`), submitting opens the
  visitor's email app with the enquiry pre-filled to puneet@corpassets.in. To deliver enquiries
  silently instead, set `FORM_ENDPOINT` to a service that accepts JSON POSTs (Formspree/Basin/Getform).
- **Social links:** none were in the company profile, so none are shown. Add them to the
  footer once confirmed.

## Image credits
Photography from Unsplash (Unsplash License), photo IDs:
1573164713988-8665fc963095, 1520869562399-e772f042f422, 1558494949-ef010cbdcc31,
1544197150-b99a580bb7a8, 1550751827-4bd374c3f58b, 1497366216548-37526070297c,
1451187580459-43490279c0fa, 1581092160562-40aa08e78837.
Partner names and logos are trademarks of their respective owners.
