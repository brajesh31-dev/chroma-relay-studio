# Security

The site is a static original design experiment. It accepts bounded palette and alpha controls, no credentials, uploads, external data, executable user content or network requests. State changes stay in the tab; values are written using textContent or bounded SVG fill attributes. The preset fragment is checked against the original fixed palette presets, never interpreted as markup. The local test HTTP server serves only explicitly enumerated site files and the custom 404.

Report a reproducible issue through the repository's available private security reporting mechanism where possible, or use the platform's appropriate security channel. Do not include credentials or other private data in public reports. Include affected path, browser, actual settings and reproduction. Avoid testing against unrelated websites or accounts. Security scan success is not a guarantee of absence of defects.
