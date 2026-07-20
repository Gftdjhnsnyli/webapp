export const contactLinks = {
  website: { label: 'Website', value: 'WEBSITE_URL', href: 'WEBSITE_URL' },
  instagram: { label: 'Instagram', value: 'https://www.instagram.com/dcyph.r?igsh=aHpmNWI1OXhsMGY1', href: 'https://www.instagram.com/dcyph.r?igsh=aHpmNWI1OXhsMGY1' },
  whatsapp: { label: 'WhatsApp', value: 'https://wa.me/255623269331', href: 'https://wa.me/255623269331' },
  tiktok: { label: 'TikTok', value: 'https://www.tiktok.com/@innohc7?_r=1&_t=ZS-96ys7vYW3gT', href: 'https://www.tiktok.com/@innohc7?_r=1&_t=ZS-96ys7vYW3gT' },
  email: { label: 'Email', value: 'innocentnyali148@gmail.com', href: 'mailto:innocentnyali148@gmail.com' },
  phone: { label: 'Phone', value: '+255XXXXXXXXX', href: 'tel:+255XXXXXXXXX' },
  sms: { label: 'SMS', value: '+255XXXXXXXXX', href: 'sms:+255XXXXXXXXX' },
};

export function isConfiguredContact(contact) {
  return Boolean(contact?.value) && !/^(WEBSITE_URL|INSTAGRAM_URL|WHATSAPP_URL|TIKTOK_URL|CONTACT_EMAIL|PHONE_NUMBER)$/.test(contact.value);
}
