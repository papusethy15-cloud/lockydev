export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}
export function formatCurrency(amount: number, currency = 'INR'): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency, minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount)
}
export function formatDate(date: Date | string | undefined): string {
  if (!date) return '—'
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(date))
}
export function formatDateTime(date: Date | string | undefined): string {
  if (!date) return '—'
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(date))
}
export function truncate(str: string, n: number): string {
  return str.length > n ? str.slice(0, n - 3) + '…' : str
}
export function readingTime(content: string): number {
  const words = content.trim().split(/\s+/).length
  return Math.ceil(words / 200)
}
export function getInitials(name: string): string {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
}
export function cloudinaryUrl(src: string, w?: number, h?: number, crop = 'fill'): string {
  if (!src || !src.includes('cloudinary.com')) return src
  const parts = ['f_auto', 'q_auto']
  if (w) parts.push('w_' + w)
  if (h) parts.push('h_' + h)
  if (w || h) parts.push('c_' + crop)
  return src.replace('/upload/', '/upload/' + parts.join(',') + '/')
}
export const cloudImg = {
  thumbnail: (src: string) => cloudinaryUrl(src, 800, 450),
  card:      (src: string) => cloudinaryUrl(src, 600, 340),
  hero:      (src: string) => cloudinaryUrl(src, 1400, 788),
  og:        (src: string) => cloudinaryUrl(src, 1200, 630),
  avatar:    (src: string) => cloudinaryUrl(src, 200, 200),
  gallery:   (src: string) => cloudinaryUrl(src, 1200, 800),
  blogHero:  (src: string) => cloudinaryUrl(src, 1200, 630),
}
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://lockydev.com'
