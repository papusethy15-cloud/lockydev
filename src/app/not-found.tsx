'use client'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Home, ArrowLeft } from 'lucide-react'
import { fadeUp } from '@/lib/animations'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="absolute inset-0 dot-grid opacity-20 pointer-events-none" />
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="text-center relative z-10 max-w-lg">
        <div className="font-heading font-black text-[160px] leading-none text-gradient-animated opacity-15 select-none mb-4">404</div>
        <h1 className="font-heading font-extrabold text-3xl mb-4 -mt-8">Page Not Found</h1>
        <p className="text-text-muted mb-8 leading-relaxed">
          The page you&apos;re looking for doesn&apos;t exist or has been moved. Let&apos;s get you back on track.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/" className="btn btn-primary gap-2"><Home size={16}/> Go Home</Link>
          <button onClick={() => window.history.back()} className="btn btn-ghost gap-2"><ArrowLeft size={16}/> Go Back</button>
        </div>
      </motion.div>
    </div>
  )
}
