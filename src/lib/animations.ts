import type { Variants } from 'framer-motion'
export const fadeUp: Variants = {
  hidden:  { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.25,0.46,0.45,0.94] } },
}
export const fadeIn: Variants = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.5, ease: 'easeOut' } },
}
export const stagger: Variants = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
}
export const staggerFast: Variants = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
}
export const cardHover = {
  rest:  { y: 0, boxShadow: '0 4px 24px rgba(0,0,0,0.3)' },
  hover: { y: -8, boxShadow: '0 0 40px rgba(108,99,255,0.35)' },
}
export const floatA = { animate: { y: [0,-24,-12,0], x: [0,8,-4,0], rotate: [0,3,-2,0], transition: { duration: 8, repeat: Infinity, ease: 'easeInOut' } } }
export const floatB = { animate: { y: [0,-16,-28,0], x: [0,-10,5,0], rotate: [0,-4,2,0], transition: { duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 1 } } }
export const floatC = { animate: { y: [0,-10,-20,0], x: [0,14,-6,0], rotate: [0,2,-3,0], transition: { duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 } } }
export const wordReveal: Variants = {
  hidden:  { opacity: 0, y: 20, filter: 'blur(4px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.5, ease: 'easeOut' } },
}
export const sentence: Variants = {
  hidden:  { opacity: 1 },
  visible: { opacity: 1, transition: { staggerChildren: 0.07, delayChildren: 0.3 } },
}
// Correct usage: <motion.div {...staggerParent} {...inViewport}>
// staggerParent spreads as: variants={stagger} initial="hidden" whileInView="visible"
// inViewport spreads as:    viewport={{ once: true, amount: 0.15 }}
export const viewportOnce = { viewport: { once: true, amount: 0.15 } }

// Convenience spread props for motion elements
export const staggerParent = { variants: stagger, initial: 'hidden', whileInView: 'visible' }
export const fadeUpItem     = { variants: fadeUp }

