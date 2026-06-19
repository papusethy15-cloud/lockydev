// Firestore document structure: settings/company
// Saved by admin dashboard → SettingsCompanyPage.tsx
// Fields: companyName, tagline, logo, favicon, email, phone, whatsapp,
//         address{line1,city,state,pincode,country},
//         socialLinks{facebook,instagram,twitter,linkedin,youtube,github},
//         gstNumber, panNumber, bankDetails{...}

export interface SiteConfig {
  companyName: string
  tagline: string
  logo: string        // Cloudinary URL — admin uploads via SingleImageUpload
  favicon: string     // Cloudinary URL
  email: string
  phone: string
  whatsapp: string
  address: {
    line1: string
    city: string
    state: string
    pincode: string
    country: string
  }
  socialLinks: {
    facebook: string
    instagram: string
    twitter: string
    linkedin: string
    youtube: string
    github: string
  }
  gstNumber?: string
  panNumber?: string
  bankDetails?: {
    bankName: string
    accountNumber: string
    ifsc: string
    holderName: string
  }
}

// Default fallback values used until Firestore loads
export const DEFAULT_CONFIG: SiteConfig = {
  companyName: 'LockyDev',
  tagline: 'Building Digital Excellence',
  logo: '',
  favicon: '',
  email: 'hello@lockydev.com',
  phone: '+91 00000 00000',
  whatsapp: '910000000000',
  address: { line1: '', city: '', state: 'Odisha', pincode: '', country: 'India' },
  socialLinks: { facebook: '', instagram: '', twitter: '', linkedin: '', youtube: '', github: '' },
}
