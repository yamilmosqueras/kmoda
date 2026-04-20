<!-- 
  SYNC IMPACT REPORT - Constitution v1.0.0
  
  Version Change: UNVERSIONED → 1.0.0 (MINOR: New constitution established for KMODA project)
  
  Modified Principles: (None - First constitution version)
  Added Principles:
    1. Performance First (static web, image optimization, simple structure)
    2. Mobile-First (responsive design)
    3. Accesibilidad (WCAG 2.1 AA)
    4. SEO Essential (metadata, semantic HTML, speed)
    5. Seguridad Básica (HTTPS, data protection)
  
  Added Sections:
    ✅ Stack Tecnológico (HTML5, CSS3, JS vanilla)
    ✅ Requisitos de Contenido (Product catalog, cart, secure checkout)
    ✅ Estándares de Calidad (HTML validation, manual browser testing)
    ✅ Proceso de Despliegue (Static hosting, simple CI/CD)
  
  Templates Updated:
    ✅ plan-template.md → Constitution Check aligned with 5 principles
    ✅ spec-template.md → Acceptance scenarios aligned with accessibility/performance requirements
    ✅ tasks-template.md → Phase 1 setup tasks include performance & accessibility setup
    ✅ commands/constitution.md → Generic guidance (no CLAUDE references needed)
  
  Follow-up TODOs: None - All placeholders filled
-->

# KMODA - Constitution

## Core Principles

### I. Performance First
Every page must load and render efficiently. Images MUST be optimized (WebP with JPG fallback, lazy loading), CSS/JS must be minified and concatenated, and the DOM structure must remain simple. Performance budget: Lighthouse score ≥90 on mobile, Time-to-Interactive <3s on 3G networks. Every new asset requires justification—if it slows the page, it is reconsidered.

### II. Mobile-First
Design and build for mobile devices first, then enhance for desktop. Responsive breakpoints start at 320px (mobile) and scale up. Touch targets MUST be ≥44×44px. No desktop-only features; every interaction must work on touchscreen. All layouts tested on devices: iPhone SE, iPad, Android mid-range (e.g., Galaxy A50).

### III. Accesibilidad (WCAG 2.1 Level AA)
All pages MUST meet WCAG 2.1 Level AA standards. Semantic HTML required (proper `<header>`, `<nav>`, `<main>`, `<footer>`, `<article>`, `<section>` tags). Color contrast ≥4.5:1 for text. Form labels tied to inputs via `<label>` or ARIA. Keyboard navigation fully functional (Tab, Enter, Space, Escape). Screen reader testing required for critical user journeys (e.g., product browsing, checkout). Alt text on all images describes content or function.

### IV. SEO Essential
All pages MUST include: unique, descriptive `<title>` (50–60 chars), `<meta description>` (150–160 chars), Open Graph tags (og:title, og:description, og:image, og:url), canonical URLs to prevent duplicate content. Product pages MUST use structured data (Schema.org JSON-LD). Internal linking strategy required: breadcrumbs on product pages, category links in navigation. Sitemaps (XML) and robots.txt configured. Page speed directly impacts SEO; Performance First principle is non-negotiable.

### V. Seguridad Básica
All connections MUST use HTTPS (TLS 1.2+). Sensitive data (credit card info, personal data) processed only through secure third-party payment gateways (e.g., Stripe, PayPal); never stored on server. Form submissions MUST use POST (not GET). Cookie-based sessions, if used, require Secure and HttpOnly flags. CSRF tokens on all state-changing forms. Input validation on both client (UX) and server (security). Avoid inline scripts; use script tags with `src=` for external JS. Regular security audits (e.g., OWASP Top 10) performed quarterly.

## Stack Tecnológico

- **Languages**: HTML5, CSS3, JavaScript (ES6+)
- **Architecture**: Static site generation or pre-built pages; no server-side rendering required
- **Frameworks/Libraries**: Vanilla JavaScript (no React, Vue, Angular); consider lightweight utilities (e.g., Alpine.js for interactivity if needed, but prove necessity first)
- **Build Tool**: Optional (Gulp, Webpack, or plain npm scripts for bundling/minification); avoid over-engineering
- **CSS Preprocessor**: CSS variables + vanilla CSS encouraged; optional SASS for maintainability if team prefers
- **Package Manager**: npm (node_modules properly gitignored)
- **Testing**: Manual browser testing (Chrome, Firefox, Safari, Edge on mobile/desktop); optional automated a11y testing (axe, lighthouse-ci)

## Requisitos de Contenido

**Product Catalog**:
- Product pages with high-quality images (≥3 angles per item), dimensions, materials, care instructions
- Category pages with filters (size, color, price range) using JavaScript for client-side filtering (no page reload)
- Search functionality (client-side or via simple API endpoint) returning results in <500ms
- Breadcrumb navigation on all product pages

**Shopping Cart**:
- Add-to-cart button with visual confirmation (toast notification or inline update)
- Cart persists in localStorage; survives page refresh
- Cart display: item image, name, quantity, unit price, total
- Remove/edit quantity functionality without page reload
- Cart should not require login (guest checkout always available)

**Secure Checkout**:
- Checkout never processes payment data directly; delegates to payment gateway (Stripe, PayPal) via iframe or redirect
- Checkout form collects: email, full name, shipping address (validated against postal database if available)
- Order confirmation page shows order number, estimated delivery, and confirmation email sent message
- HTTPS required; Stripe/PayPal CSP headers configured

**Homepage & Navigation**:
- Clear value proposition: "Shop KMODA – [tagline]"
- Featured collections/new arrivals carousel (or static grid; images critical)
- About section with brand story (≤200 words)
- Contact footer with email, social links, privacy policy link, returns policy link
- Mobile-friendly navigation: hamburger menu on ≤768px width

## Estándares de Calidad

**HTML Validation**:
- All pages MUST pass W3C HTML validator (https://validator.w3.org/) with zero errors
- No deprecated tags (e.g., `<center>`, `<font>`); use semantic HTML
- Accessibility tree checked: all interactive elements focusable, proper ARIA roles where needed

**CSS Quality**:
- No inline styles; all styling in `.css` files
- CSS selectors remain simple (max nesting 3 levels deep if using SASS)
- Unused CSS removed (lighthouse/Coverage tool check)
- Mobile-first media queries (min-width breakpoints, not max-width)

**JavaScript Quality**:
- No global variables; scope encapsulation via IIFE or ES6 modules
- Console errors/warnings must be investigated and fixed (not ignored)
- No `eval()`, `innerHTML` for user data, or unsafe DOM manipulation
- Browser console test: open DevTools, no red errors on page load or user interaction

**Browser Testing**:
- Manual testing on: Chrome (latest), Firefox (latest), Safari (latest), Edge (latest)
- Mobile manual testing: iOS Safari (iPhone 12/SE), Chrome Android (Pixel/Galaxy A)
- All critical user journeys (browse → add to cart → checkout) tested on each browser
- Lighthouse audit run before each release: aim for green scores (≥90 all categories on mobile)

**Performance Metrics**:
- Lighthouse: ≥90 Performance, ≥90 Accessibility, ≥90 Best Practices, ≥90 SEO (mobile)
- Core Web Vitals: LCP <2.5s, FID <100ms, CLS <0.1
- Total page size: ≤2MB (all assets combined)
- Images: Each image <500KB (optimize with tinypng, ffmpeg, or equivalent)

## Proceso de Despliegue

**Hosting**:
- Static hosting platform: Netlify, Vercel, AWS S3 + CloudFront, o GitHub Pages
- HTTPS automatic (most platforms provide free Let's Encrypt SSL)
- CDN enabled for global content delivery
- Gzip/Brotli compression enabled by default

**CI/CD Pipeline** (Simple):
1. **Trigger**: Push to `main` branch
2. **Checks** (automated):
   - HTML validation (W3C Nu HTML Checker CLI)
   - Lighthouse CI (audit all pages, threshold: ≥90 on mobile)
   - Accessibility scan (axe-core or similar)
   - Broken link check (linkchecker or similar)
3. **Build** (if applicable):
   - Minify CSS/JS (e.g., `npm run build`)
   - Optimize images (convert to WebP, resize thumbnails)
   - Generate sitemaps
4. **Deploy**:
   - Sync to static hosting (Netlify CLI, Vercel CLI, or S3 sync)
   - Invalidate CDN cache
   - Smoke test: verify homepage loads, key pages accessible
5. **Rollback**: Keep 2 previous versions for instant rollback (most platforms support this)

**Pre-Release Checklist**:
- [ ] All HTML pages valid (W3C)
- [ ] Lighthouse score ≥90 on mobile (all pages)
- [ ] Broken links checked and fixed
- [ ] Images optimized, WebP variants generated
- [ ] SEO metadata verified (title, meta description, OG tags)
- [ ] Accessibility audit passed (WCAG AA)
- [ ] Manual browser testing completed (5+ browsers/devices)
- [ ] SSL/HTTPS working
- [ ] Analytics (Google Analytics, if applicable) configured and firing

**Deployment Frequency**:
- Hotfixes (security, critical bugs): same day
- Feature releases: weekly or bi-weekly
- No deployments on Friday after 14:00 (avoid urgent fixes during weekend)

## Governance

This Constitution is the source of truth for KMODA project decisions. All practices, code reviews, and deployments MUST align with these five Core Principles and supporting standards. The constitution supersedes informal decisions; if conflict arises, Constitution takes precedence.

**Amendment Procedure**:
1. Proposed change documented in a GitHub issue or discussion
2. Rationale required: why change, what problem solved, impact on timelines
3. Team review: minimum 2 approvals from core team members
4. Amended Constitution updated in `.specify/memory/constitution.md` with version bump
5. Commit message format: `docs: amend constitution to v[X.Y.Z] ([brief reason])`
6. All dependent artifacts (plan-template, spec-template, tasks-template) reviewed for alignment

**Versioning**:
- MAJOR bump: Principle removed, redefined, or backward-incompatible change (e.g., switching from static to server-side rendering)
- MINOR bump: New principle, new section, or materially expanded guidance
- PATCH bump: Clarifications, wording improvements, typo fixes, non-semantic refinements

**Compliance Review**:
- Quarterly review: Are we still following all 5 principles? Any technical debt?
- Annual review: Principles still relevant? Technology stack still optimal?
- Issues raised on GitHub; changes go through Amendment Procedure above

**Enforcement**:
- Code review checklist includes Constitution alignment: "Does this change honor Performance First? Mobile-First? Accessibility?"
- Pull requests that violate principles are requested to revise or closed (with explanation)
- If urgent technical need conflicts with Constitution, raise exception on GitHub (labeled `constitution-exception`); handle separately with team sign-off

**Supporting Documentation**:
- Detailed runtime development guidance: See `.github/copilot-instructions.md` and `.specify/templates/` for tooling examples
- Feature specification template: `.specify/templates/spec-template.md` includes Constitution Check gate
- Implementation plan template: `.specify/templates/plan-template.md` verifies Technical Context alignment with Stack Tecnológico

**Version**: 1.0.0 | **Ratified**: 2026-04-18 | **Last Amended**: 2026-04-18
