/**
 * WhatsApp utility — builds professional wa.me links using company number from Firestore
 * Company number is stored in settings/company.whatsapp (set by admin)
 */

// Normalise any phone string → pure digits with country code
export function normaliseWA(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  if (!digits) return '910000000000'
  // Add 91 prefix if missing (India default)
  return digits.startsWith('91') || digits.length > 11 ? digits : `91${digits}`
}

export function waLink(number: string, message: string): string {
  const n = normaliseWA(number)
  return `https://wa.me/${n}?text=${encodeURIComponent(message)}`
}

// ── Pre-written professional messages ─────────────────────────────────────────

export const WA_MESSAGES = {
  generalEnquiry: (company: string) =>
    `Hi ${company} Team! 👋\n\nI came across your website and I'm interested in your services.\n\nCould you please share more details about your packages and pricing?\n\nThank you!`,

  projectDiscussion: (company: string) =>
    `Hi ${company} Team! 👋\n\nI'd like to discuss a web/app development project with you.\n\nCould we schedule a quick call or chat about my requirements?\n\nLooking forward to connecting!`,

  packageEnquiry: (company: string, packageName: string) =>
    `Hi ${company} Team! 👋\n\nI'm interested in the *${packageName}* package on your website.\n\nCould you please provide more details and help me get started?\n\nThank you!`,

  freeQuote: (company: string) =>
    `Hi ${company} Team! 👋\n\nI'd like to get a *free quote* for my project.\n\nPlease let me know what information you need to provide an estimate.\n\nThank you!`,

  purchaseEnquiry: (company: string, itemName: string, amount: string) =>
    `Hi ${company} Team! 👋\n\nI'd like to purchase *${itemName}* from your website.\n\n💰 Amount: ${amount}\n\nCould you please guide me on the payment process?\n\nThank you!`,

  digitalProductEnquiry: (company: string, productName: string, price: string) =>
    `Hi ${company} Team! 👋\n\nI'm interested in purchasing:\n📦 *${productName}*\n💰 Price: ${price}\n\nPlease share payment details so I can proceed.\n\nThank you!`,

  supportEnquiry: (company: string, orderNum?: string) =>
    `Hi ${company} Support Team! 👋\n\nI need help with${orderNum ? ` order *${orderNum}*` : ' my account'}.\n\nCould someone assist me please?\n\nThank you!`,

  subscriptionCancellation: (company: string) =>
    `Hi ${company} Team! 👋\n\nI'd like to cancel my subscription. Could you please guide me through the process?\n\nOrder/Account details will be shared upon request.\n\nThank you!`,

  renewalPayment: (company: string, serviceName: string, amount: string, dueDate: string) =>
    `Hi ${company} Team! 👋\n\nI'd like to renew my service:\n🔄 *${serviceName}*\n💰 Amount: ${amount}\n📅 Due: ${dueDate}\n\nPlease share payment details.\n\nThank you!`,
}
