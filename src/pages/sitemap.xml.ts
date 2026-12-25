import { projects } from '../data'
import { pages, path } from '../nav'
import type { APIRoute } from 'astro'
export const GET: APIRoute = ({ site }) =>
  new Response(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      [...pages.map((p) => p[0]), ...projects.map((p) => 'projects/' + p.slug)]
        .map((s) => '<url><loc>' + new URL(path(s), site) + '</loc></url>')
        .join('') +
      '</urlset>',
    { headers: { 'Content-Type': 'application/xml' } },
  )
