# Interface and design system

## Decisions

A compact sidebar provides stable navigation between documents. The overview combines an introduction, two primary actions, four illustrated project links and short experience and skill summaries. Project detail pages use a narrower reading column. A large heading and a one-sentence outcome precede technical detail.

The line landscape and four geometric studies are original illustrations generated with graphics.mjs. They identify entries without suggesting a product screenshot. Run node graphics.mjs to regenerate their WebP files and shared PNG social card. Source screenshots come from the previous portfolio. Evidence images use responsive WebP sources and plain links to the larger render.

Geist Variable is local, with a copy of its license. Theme tokens in src/style.css control surfaces, text, borders, active areas and blue accents. Desktop navigation is 236px wide, narrows to 205px and folds into a disclosure at 950px. The project grid becomes one column at 740px. Navigation expands in document flow. Focus has a visible outline, Escape closes the menu, native controls announce their names and the directory count is a live status. Motion preferences suppress transitions.

## References reviewed

- [Linear](https://linear.app/) and [Raycast](https://www.raycast.com/) present product behavior early. The overview borrows the concise hierarchy. Heavy launch sequences would slow access to the CV.
- [Vercel Geist](https://vercel.com/geist/introduction) and [GitHub Primer](https://primer.style/) informed spacing, predictable focus and low-contrast surfaces with readable foregrounds.
- [Stripe](https://stripe.com/) uses diagrams to explain implementation. Short request paths work better here than interactive product simulations.
- [Astro portfolio example](https://github.com/withastro/astro/tree/main/examples/portfolio) and [Next.js starter blog](https://github.com/timlrx/tailwind-nextjs-starter-blog) illustrate content-driven layouts. A small static generator suits this project because all content is known at build time. A blog engine and client application shell would add maintenance for unused features.

These are design observations, not benchmark comparisons. No template code, illustrations or product identity was imported from those examples.
