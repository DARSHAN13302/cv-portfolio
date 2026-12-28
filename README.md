# Darshan S S — Engineering Portfolio

**Primary live site:** https://darshan13302-portfolio.vercel.app/  
**GitHub Pages mirror:** https://darshan13302.github.io/cv-portfolio/  
**Printable résumé:** https://darshan13302-portfolio.vercel.app/resume.html  
**Source:** https://github.com/DARSHAN13302/cv-portfolio

A responsive, accessible personal portfolio for Darshan S S, focused on cybersecurity, information security, systems engineering, DevSecOps and software development.

## Highlights

- Responsive, accessible static website with semantic HTML, CSS and vanilla JavaScript.
- Project cards with category filters and explicit maturity labels.
- Dedicated printable résumé page (use **Print / Save as PDF**).
- Search and social metadata, canonical URL and Person structured data.
- No runtime framework, database, paid theme, analytics SDK or external JavaScript dependency.

## Featured work

- **Linux Privilege Auditor:** read-only Linux audit toolkit in development. Source is private during active development.
- **EndpointGuard:** Windows service/process monitoring project in development.
- **AegisOps:** AI-agent/removable-media security concept; current portfolio demo includes simulated client-side behaviour and does not protect live assets.
- **SocietyDesk:** early-development platform case study; not for real resident data at this stage.
- **Spoke:** front-end reservation prototype using sample data.

Project status and limitations are intentionally stated. Technology exposure is not presented as expert-level proficiency, and the portfolio does not invent project metrics, testimonials or client outcomes.

## Local preview

Open `index.html` directly in a browser, or use a local static server:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Quality checks

```bash
python3 scripts/validate_site.py
node --check assets/site.js
```

GitHub Actions runs these checks for pushes to `main` and pull requests targeting `main`.

## Deployment and domains

- **Vercel:** Git-connected deployment from the `main` branch. Pushes to `main` trigger automatic production deployment and preview URLs are provided for pull requests.
- **GitHub Pages:** the existing Pages project remains available as a mirror at `https://darshan13302.github.io/cv-portfolio/`.
- **Free branded hostnames:** `*.vercel.app` and `*.github.io` are provided by the hosting platforms.
- A custom domain such as `www.darshan.me` requires separate registration and renewal; it is not included in the free hosting subdomain.

## Maintainer

Darshan S S  
Email: darshan13302@gmail.com  
GitHub: https://github.com/DARSHAN13302  
LinkedIn: https://www.linkedin.com/in/darshan-ss-dss/
