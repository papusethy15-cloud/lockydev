/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl:           process.env.NEXT_PUBLIC_SITE_URL || 'https://lockydev.com',
  generateRobotsTxt: false,
  exclude:           ['/dashboard', '/dashboard/*', '/checkout', '/checkout/*', '/login', '/register'],
  changefreq:        'weekly',
  priority:          0.7,
}
