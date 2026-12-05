# BandikuiCabs — Official Website (v3.0)

Modern, 3D-animated, security-hardened static web application for **BandikuiCabs** (`swastikaconnect/BandikuiCabs`), hosted on **GitHub Pages**.

- **Live Website:** https://swastikaconnect.github.io/BandikuiCabs/
- **Call / WhatsApp Dispatch:** +91 75976 92374
- **Email:** swastika.connect@gmail.com
- **Location:** Near Railway Station & Taxi Stand, Bandikui, Dausa, Rajasthan 303313

## Security & Architecture
- **Zero Secrets in Repository:** No Supabase credentials, service keys, or external DB URLs are exposed in this public repo.
- **Hardened Frontend:** Content Security Policy (`CSP`), `rel="noopener noreferrer"` on external links, strict input validation, and XSS-safe HTML escaping (`BC_UTIL.escapeHtml`).
- **Optional Live Database Guide:** See `security/supabase-rls-and-proxy.md` to connect your Supabase database safely via Row Level Security (RLS) + a Cloudflare Worker / Supabase Edge Function proxy so your `supabase.co` URL and customer/driver numbers stay protected.
