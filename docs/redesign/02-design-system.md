# A² assembly

An engineering diagram anchors the first screen. Visitors can follow a project brief, an agent request or a CRM workflow through three connected layers. The HTML description and both actions render independently. Service selection narrows the four homepage paths and eight detailed offers. Keep data-category on each service article, use web, business, ai or mobile, and keep All as the initial view. Native buttons carry pressed state and a live count. With scripts disabled every offer remains available.

## Visual contract

Edit assets/css/system.css and run npm run build. The home page and interior pages share this contract.

- Use obsidian #03070F for the page, #0A0E17 for recessed bands, #111827 for raised surfaces, #F8FAFC for headings and #B2BFD1 for secondary text. Champagne #E5C16C identifies primary actions. Cyan #54E7F2 identifies technical details. Reserve the brighter signal and metallic tones for illustration. Light mode uses dark ochre and teal on warm white.
- Keep DM Sans for controls and reading, Playfair Display italic for brand emphasis. The existing pair preserves recognition and avoids a new font request. Use 700 weight and tight tracking for headings, fluid sizes for display text and 1.65 leading for body text.
- Use the 4, 8, 12, 16, 24, 32, 48, 64, 96 px spacing scale. Cap content at 1200 px. Section padding scales from 48 to 96 px. Use 10 px controls, 14 px panels, single line dividers for process and FAQ, and restrained header shadows. Header layer 300 sits below the drawer at 12000.
- The hero stacks at 860 px and below. At 520 px simplify secondary actions. Use the existing compact navigation below 1091 px. Grid tracks adapt to available width. Keep media thresholds in CSS because native CSS variables cannot supply media conditions.
- Preserve ordinary links, visible keyboard focus, drawer Escape and focus restoration, mobile dock clearance, and native scrolling.

## Rendering and motion

CSS handles hover and hero copy. Web Animations handles one-time section reveals and service results. Interaction takes 180 ms, filtering 280 ms, reveals 560 ms, and assembly 1.1 seconds. Only the diagram runs continuously. No smooth-scroll library, timeline dependency or framework migration is needed.

The dynamically imported stack.js projects 3D vertices into Canvas 2D. The bounded camera permits a fixed drawing order. Three.js would add a GPU context and dependency for three simple layers. React Three Fiber and Drei would also require React. CSS and native observers cover the timeline and scrolling work of GSAP, ScrollTrigger, Motion or Lenis here.

The canvas needs no WebGL. A reserved SVG remains visible until the first successful paint. Fine pointers steer the camera with damping. Touch users select scenarios without drag interception. Pause freezes the pose. Reduced motion, data saving and low device hints use a still frame. Limit the backing width to 1280 px and pixel ratio to 2, or 1 on constrained devices. Eight expensive paints over 24 ms switch to a static view. Visibility changes suspend updates and page exit disconnects observers and releases canvas storage. Restore on back-forward cache return.

## Validation

Run a loopback static server on port 4173 and use node scripts/capture-redesign.mjs candidate3 from the repository root. Compare with the same script against the original checkout. Capture uses Chromium, dark preference, reduced motion, external resources blocked and eager image decoding. The eight sizes are 360×800, 390×844, 430×932, 768×1024, 1024×768, 1366×768, 1440×900 and 1920×1080. Each set contains 104 full pages, eight hero crops and metrics.json. No document overflow in either set.

Across the matrix, median observed encoded resource bytes rose from 186,922 to 197,994. Median local navigation load went from about 70 to 51 ms. Concurrent localhost timing varies and excludes remote fonts and services. These are diagnostic samples, not field performance or a speedup claim.

Simultaneous local cold loads reproduced ERR_CONNECTION_REFUSED on JavaScript requests from Python's static server, including the filter module. The precise missing asset in the original axe run is unknown. Use one Playwright worker to avoid that contention. Tests cover filters, motion preferences, pause and resume, unavailable canvas, layout, axe, keyboard and inquiry flows. No production form submission or live email test. Physical phones, Safari and Firefox remain manual review items.
