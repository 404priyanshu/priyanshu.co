export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/lab']
    },
    sitemap: 'https://priyanshu.co/sitemap.xml'
  }
}
