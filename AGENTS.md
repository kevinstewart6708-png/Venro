# VÉNRO project instructions

These rules apply to all future storefront, account, checkout and admin work in this repository.

## Design direction
- VÉNRO is a premium streetwear, football-culture and performance retailer. Design for real product discovery and buying, not a SaaS dashboard.
- Use the installed Archivo variable font as the main type family. Keep body text readable, headings deliberate, and product details plain. Do not use italic styling.
- Keep the existing dark-first palette and fully support the light theme. Do not introduce acid green, purple gradients, generic cream-and-gold luxury styling, or a second unrelated display face.
- Product photography is the content. Use real Cloudinary product imagery, correct aspect ratios, and predictable image loading. Never use empty gradient rectangles as product substitutes.
- Prefer open layouts, whitespace, alignment, editorial image placement and simple dividers. Do not wrap each section or product in an identical bordered card. Avoid nested cards.
- Use sentence case for customer-facing labels and buttons. Remove decorative labels and all-caps metadata when they do not help navigation.
- Motion must be input-led, subtle and interruptible. Do not autoplay product carousels. Respect prefers-reduced-motion.

## Liquid glass
- Use Liquid Glass sparingly on functional layers: sticky navigation, the mobile navigation panel, contextual action bars and small controls floating over imagery.
- A glass surface needs translucent colour, background blur and saturation, a crisp tinted edge, an inner highlight and a restrained layered shadow. A transparent background by itself is not glass.
- Keep product photos, product copy, catalogue grids, reviews and other content surfaces clear. Do not put every page section inside glass.
- Maintain contrast in both themes. Provide solid-material fallbacks for browsers without backdrop-filter and users who request reduced transparency.

## Engineering and quality
- Keep the existing Next.js App Router, React, Neon Postgres, Cloudinary and Render architecture. Do not add dependencies without a real need.
- Keep API keys server-only. Never put credentials in source code, logs or browser props.
- All money and inventory changes must remain server-validated. Never treat a receipt upload as proof that money has cleared.
- Customer data must be scoped by the authenticated account. Guest lists may remain local, but account data must persist in Postgres.
- Use semantic buttons and links, labels for every form field, visible focus states, descriptive alt text, 44px touch targets, keyboard support and live feedback for async actions.
- Test dark/light mode, narrow mobile, reduced motion/transparency, keyboard navigation, long product names, empty states and failing requests.
- Run the production build and inspect Render deployment status before saying a change is live.

## Installed GitHub skills
- `.agents/skills/frontend-design/SKILL.md` (Apache-2.0): https://github.com/anthropics/skills/tree/main/skills/frontend-design
- `.agents/skills/web-design-guidelines/SKILL.md` and `references/command.md` (MIT): https://github.com/vercel-labs/web-interface-guidelines
- Apple Liquid Glass guidance: https://developer.apple.com/design/human-interface-guidelines/materials

Read the applicable skill before major redesigns and use the Vercel command rules for accessibility, responsive design, performance and interaction review.

## 3D experience
- Read `.agents/skills/3d-fashion-experience/SKILL.md` before adding 3D scenes.
- Keep the React 19 / Fiber 9 / Drei 10 versions aligned; these packages are already installed.
- Use a single purposeful WebGL scene for brand storytelling, dynamically loaded and stopped outside the viewport.
- Use the DOM for navigation, product details, prices, product selection and checkout. WebGL is decorative/progressive enhancement, never a required control layer.
- Do not create fake 3D versions of products. Use approved SKU models only; the current VÉNRO brand monogram is an abstract brand object.
- No acid-green runway grids, floating primitive product stand-ins, constant spinning, or global smooth-scroll override.
- Respect reduced motion and retain a static fallback when WebGL is unavailable.

## 3D and motion references
- React Three Fiber (MIT): https://github.com/pmndrs/react-three-fiber
- Drei helpers (MIT): https://github.com/pmndrs/drei
- 14islands WebGL/DOM scroll rig (MIT, reference only): https://github.com/14islands/r3f-scroll-rig
- Motion animation library (MIT, reference only): https://github.com/motiondivision/motion
- Lenis scrolling library (MIT, reference only): https://github.com/darkroomengineering/lenis
