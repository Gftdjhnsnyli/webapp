export const contactLinks = {
  website: { label: 'Website', value: 'WEBSITE_URL', href: 'WEBSITE_URL' },
  instagram: { label: 'Instagram', value: 'INSTAGRAM_URL', href: 'INSTAGRAM_URL' },
  whatsapp: { label: 'WhatsApp', value: 'WHATSAPP_URL', href: 'WHATSAPP_URL' },
  tiktok: { label: 'TikTok', value: 'TIKTOK_URL', href: 'TIKTOK_URL' },
  email: { label: 'Email', value: 'CONTACT_EMAIL', href: 'mailto:CONTACT_EMAIL' },
  phone: { label: 'Phone', value: 'PHONE_NUMBER', href: 'tel:PHONE_NUMBER' },
};

export function isConfiguredContact(contact) {
  return Boolean(contact?.value) && !/^(WEBSITE_URL|INSTAGRAM_URL|WHATSAPP_URL|TIKTOK_URL|CONTACT_EMAIL|PHONE_NUMBER)$/.test(contact.value);
}
