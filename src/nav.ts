export const base = '/Portfolio/'
export const pages = [
  ['', 'Overview', 'Engineering portfolio'],
  ['experience', 'Experience', 'School software and tenant isolation at EduLatics.'],
  ['projects', 'Projects', 'Search engineering case studies by discipline, technology and status.'],
  ['skills', 'Technical skills', 'Tools and practices demonstrated through implementation.'],
  ['research', 'Research & study', 'Research, education and verified credentials.'],
  ['resume', 'Résumé', 'Read or download the one-page backend developer résumé.'],
  ['contact', 'Contact', 'Get in touch about backend, SaaS and full-stack engineering.'],
]
export const path = (slug: string) => base + (slug ? slug + '/' : '')
