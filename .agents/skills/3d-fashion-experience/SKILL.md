---
name: 3d-fashion-experience
description: Build restrained, high-quality 3D and motion experiences for VÉNRO without turning the storefront into a generic WebGL demo.
---

# VÉNRO 3D experience direction

## Reference projects
- React Three Fiber: https://github.com/pmndrs/react-three-fiber
- Drei: https://github.com/pmndrs/drei
- 14islands scroll rig: https://github.com/14islands/r3f-scroll-rig
- Motion: https://github.com/motiondivision/motion
- Lenis: https://github.com/darkroomengineering/lenis

The project already has React 19, Next.js App Router, Three.js, `@react-three/fiber@9`, and `@react-three/drei@10`. Fiber v9 is the React 19 pairing. Prefer the installed stack before adding a dependency.

## Visual rules
- Build from VÉNRO's real materials: brushed chrome, graphite, jersey fabric, rubber, and real product photography.
- Make one scene memorable. Keep catalogue, account, checkout, and product information easy to read and fast.
- Do not use neon green, purple glow, floating cubes, random particles, fake human mannequins, generic abstract blob packs, or endless spinning.
- Do not present procedural geometry as an actual product model. Only show a garment or shoe in 3D when VÉNRO has an accurate, approved model for that SKU.
- Use real category and product photos for shopping links. Do not replace product photography with decorative gradients.

## Performance and access
- Dynamically load WebGL; leave useful HTML and CSS in place if WebGL is unavailable.
- Use one shared scene per visual experience, not a canvas for every card.
- Cap device pixel ratio, stop continuous rendering when the scene is off-screen, and respect reduced motion.
- Keep the DOM responsible for headings, links, prices, labels, and keyboard interactions.
- Treat 3D as progressive enhancement. It must not block navigation, add-to-bag, filters, or checkout.
- Avoid globally overriding native scroll. Preserve sticky elements, browser gestures, and nested scroll behaviour.
- Check dark and light themes, narrow mobile, reduced motion, and keyboard access before calling the result complete.
