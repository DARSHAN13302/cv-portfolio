# Darshan S S — Engineering Portfolio

**Primary live site:** https://darshan13302-portfolio.vercel.app/  
**Printable résumé:** https://darshan13302-portfolio.vercel.app/resume.html  
**GitHub Pages mirror:** https://darshan13302.github.io/cv-portfolio/  
**Source:** https://github.com/DARSHAN13302/cv-portfolio

A responsive, accessible personal portfolio for Darshan S S, focused on cybersecurity, information security, systems engineering, DevSecOps, AI and software development.

## Portfolio sections

- Professional introduction and profile summary.
- Featured defensive-security, endpoint, AI-security and platform projects.
- Additional VLSI/RTL, hardware-analysis, AI-learning, electronics-discovery and product case-study projects.
- Evidence-backed project achievements and milestones.
- Skills grouped by cybersecurity, programming, backend/web, DevOps, AI/data and digital design.
- Internship and professional experience, education, certifications and ongoing learning.
- Public professional, coding and cybersecurity learning profiles.
- Printable résumé page with Print / Save as PDF.

## Evidence and accuracy

- **Verilog Digital Design:** repository documents a 4-bit synchronous counter advanced testbench with 30/30 checks passed; also includes SIPO, 8-operation ALU and sequence detector exercises.
- **OrgAtlas:** repository documents 24 role profiles with 13 structured fields per profile and read-only API endpoints.
- **SocietyDesk:** v0.1.x repository documents invite registration, lockout, role checks, tenant isolation, audit logging, security headers, rate limiting and PostgreSQL-backed tests. The wider product remains early development; do not store real resident data.
- **Cognifyz:** public repository covers Tasks 1–8 with verification scripts/output.
- **HAWK:** all included benchmark rows are synthetic demonstration data; they are not measured hardware results.
- **AegisOps:** defensive-first early-stage project. It does not ingest live endpoint/EDR telemetry or perform USB control, autonomous containment or live protection.
- **Spoke:** front-end prototype using sample data; no live availability or real reservations.

Achievements listed are project and repository evidence, not claims of external awards or professional certifications. Profile links use recorded handles and should be checked for correct public-account resolution before broad distribution. Credential issuer URLs and the public Credly collection URL still need to be added.

## Local preview

```bash
python -m http.server 8000
```

Open `http://localhost:8000`.

## Quality checks

```bash
python3 scripts/validate_site.py
node --check assets/site.js
```

GitHub Actions runs these checks for pushes to `main` and pull requests targeting `main`.

## Deployment

Vercel production: https://darshan13302-portfolio.vercel.app/  
GitHub Pages mirror: https://darshan13302.github.io/cv-portfolio/

The Vercel project is linked to the `main` branch and uses the Git-connected automatic deployment flow. A custom domain such as `www.darshan.me` requires separate registration and renewal; the free hosting hostname is provided by Vercel.

## Maintainer

Darshan S S  
Email: darshan13302@gmail.com  
GitHub: https://github.com/DARSHAN13302  
LinkedIn: https://www.linkedin.com/in/darshan-ss-dss/
