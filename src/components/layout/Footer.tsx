'use client'
import Link from 'next/link'
import { Zap, Mail, Phone, MapPin, Heart, Facebook, Instagram, Twitter, Linkedin, Youtube, Github } from 'lucide-react'
import { useSiteConfig } from '@/components/providers/SiteConfigProvider'
import { waLink, WA_MESSAGES } from '@/lib/whatsapp'

const NAV_LINKS = {
  Services: [
    { label:'Business Website', href:'/packages' },
    { label:'Web Application',  href:'/packages' },
    { label:'Mobile App',       href:'/packages' },
    { label:'SEO Services',     href:'/packages' },
    { label:'Maintenance',      href:'/packages' },
  ],
  Company: [
    { label:'About Us',   href:'/about'     },
    { label:'Portfolio',  href:'/portfolio' },
    { label:'Blog',       href:'/blog'      },
    { label:'Contact',    href:'/contact'   },
  ],
  Client: [
    { label:'Sign In',      href:'/login'              },
    { label:'Register',     href:'/register'           },
    { label:'My Dashboard', href:'/dashboard'          },
    { label:'Invoices',     href:'/dashboard/invoices' },
  ],
}

const SOCIAL_ICONS = [
  { key:'facebook',  Icon: Facebook,  label:'Facebook'  },
  { key:'instagram', Icon: Instagram, label:'Instagram' },
  { key:'twitter',   Icon: Twitter,   label:'Twitter'   },
  { key:'linkedin',  Icon: Linkedin,  label:'LinkedIn'  },
  { key:'youtube',   Icon: Youtube,   label:'YouTube'   },
  { key:'github',    Icon: Github,    label:'GitHub'    },
]

export default function Footer() {
  const config = useSiteConfig()  // reads from Firestore settings/company

  const waNumber = config.whatsapp.replace(/\D/g, '')
  const waHref   = waLink(config.whatsapp, WA_MESSAGES.projectDiscussion(config.companyName))

  const contactItems = [
    { Icon: Mail,   href: config.email   ? `mailto:${config.email}` : null, label: config.email   || 'hello@lockydev.com' },
    { Icon: Phone,  href: config.phone   ? `tel:${config.phone.replace(/\s/g,'')}`  : null, label: config.phone   || '+91 00000 00000' },
    { Icon: MapPin, href: null, label: [config.address?.city, config.address?.state, config.address?.country].filter(Boolean).join(', ') || 'Odisha, India' },
  ]

  // Only show social icons that have a value saved in admin settings
  const activeSocials = SOCIAL_ICONS.filter(s => config.socialLinks[s.key as keyof typeof config.socialLinks])

  return (
    <footer style={{ position:'relative', borderTop:'1px solid rgba(255,255,255,0.06)', background:'#12121F', overflow:'hidden' }}>
      <div style={{ position:'absolute', top:0, left:0, right:0, height:'1px', background:'linear-gradient(135deg,#6C63FF,#FF6584)', opacity:0.5 }} />
      <div style={{ position:'absolute', top:'-10rem', left:'50%', transform:'translateX(-50%)', width:'40rem', height:'20rem', background:'radial-gradient(ellipse,rgba(108,99,255,0.07),transparent 70%)', pointerEvents:'none' }} />

      <div style={{ maxWidth:'1280px', margin:'0 auto', padding:'4rem 1.5rem 2rem', position:'relative' }}>
        <div className="footer-grid" style={{ display:'grid', gap:'3rem' }}>

          {/* Brand column */}
          <div style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
            {/* Logo from Cloudinary OR text fallback */}
            <Link href="/" style={{ display:'flex', alignItems:'center', gap:'0.625rem', textDecoration:'none', width:'fit-content' }}>
              {config.logo ? (
                <img src={config.logo} alt={config.companyName} style={{ height:'2.25rem', width:'auto', objectFit:'contain', maxWidth:'10rem' }} />
              ) : (
                <>
                  <div style={{ width:'2.25rem', height:'2.25rem', borderRadius:'11px', background:'linear-gradient(135deg,#6C63FF,#FF6584)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 0 20px rgba(108,99,255,0.35)' }}>
                    <Zap size={17} color="white" fill="white" />
                  </div>
                  <span style={{ fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:800, fontSize:'1.2rem', color:'#F1F1F1' }}>
                    {config.companyName.includes('Dev')
                      ? <>{config.companyName.replace('Dev','')}<span style={{ background:'linear-gradient(135deg,#6C63FF,#FF6584)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>Dev</span></>
                      : config.companyName
                    }
                  </span>
                </>
              )}
            </Link>

            {/* Tagline from admin */}
            <p style={{ color:'#8B8FA8', fontSize:'0.875rem', lineHeight:1.7, maxWidth:'22rem' }}>
              {config.tagline || 'We build modern digital products — websites, web apps and mobile apps — that grow your business.'}
            </p>

            {/* Contact info from admin settings */}
            <div style={{ display:'flex', flexDirection:'column', gap:'0.625rem' }}>
              {contactItems.map(({ Icon, href, label }) => (
                <div key={label} style={{ display:'flex', alignItems:'center', gap:'0.625rem' }}>
                  <div style={{ width:'1.75rem', height:'1.75rem', borderRadius:'7px', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.07)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                    <Icon size={12} color="#4A4D6A" />
                  </div>
                  {href
                    ? <a href={href} style={{ color:'#8B8FA8', fontSize:'0.8125rem', textDecoration:'none' }}>{label}</a>
                    : <span style={{ color:'#8B8FA8', fontSize:'0.8125rem' }}>{label}</span>
                  }
                </div>
              ))}
              {/* WhatsApp link if number set */}
              {waNumber && (
                <a href={waHref} target="_blank" rel="noopener noreferrer"
                  style={{ display:'inline-flex', alignItems:'center', gap:'0.5rem', marginTop:'0.25rem', padding:'0.5rem 0.875rem', borderRadius:'10px', background:'linear-gradient(135deg,#25D366,#128C7E)', color:'#fff', fontSize:'0.8125rem', fontWeight:600, textDecoration:'none', width:'fit-content', boxShadow:'0 4px 12px rgba(37,211,102,0.25)' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
                  Chat on WhatsApp
                </a>
              )}
            </div>

            {/* Social icons — only show ones admin has filled in */}
            {activeSocials.length > 0 && (
              <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap' }}>
                {activeSocials.map(({ key, Icon, label }) => (
                  <a key={key} href={config.socialLinks[key as keyof typeof config.socialLinks]} target="_blank" rel="noopener noreferrer" aria-label={label}
                    style={{ width:'2rem', height:'2rem', borderRadius:'8px', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.07)', display:'flex', alignItems:'center', justifyContent:'center', color:'#4A4D6A', textDecoration:'none' }}>
                    <Icon size={14} />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Link columns */}
          {Object.entries(NAV_LINKS).map(([title, links]) => (
            <div key={title} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
              <h4 style={{ fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:700, fontSize:'0.75rem', color:'#F1F1F1', textTransform:'uppercase', letterSpacing:'0.1em' }}>
                {title}
              </h4>
              <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:'0.625rem' }}>
                {links.map(link => (
                  <li key={link.label}>
                    <Link href={link.href} style={{ color:'#8B8FA8', fontSize:'0.875rem', textDecoration:'none' }}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="footer-bottom" style={{ marginTop:'3rem', paddingTop:'1.5rem', borderTop:'1px solid rgba(255,255,255,0.05)', display:'flex', gap:'1rem' }}>
          <p style={{ color:'#4A4D6A', fontSize:'0.75rem' }}>
            © {new Date().getFullYear()} {config.companyName || 'LockyDev'}. All rights reserved.
          </p>
          <div style={{ display:'flex', alignItems:'center', gap:'1rem', marginLeft:'auto', flexWrap:'wrap' }}>
            <p style={{ color:'#4A4D6A', fontSize:'0.75rem', display:'flex', alignItems:'center', gap:'0.375rem' }}>
              Made with <Heart size={11} style={{ color:'#FF6584', fill:'#FF6584' }} /> in India
            </p>
            <Link href="/privacy" style={{ color:'#4A4D6A', fontSize:'0.75rem', textDecoration:'none' }}>Privacy</Link>
            <Link href="/terms"   style={{ color:'#4A4D6A', fontSize:'0.75rem', textDecoration:'none' }}>Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
