import { Globe, Instagram, Mail, MessageCircle, Music2 } from 'lucide-react';
import ContactLink from './ContactLink';
import { contactLinks } from '../../config/contactLinks';

const items = [
  ['website', Globe],
  ['instagram', Instagram],
  ['whatsapp', MessageCircle],
  ['tiktok', Music2],
  ['email', Mail],
];

export default function SocialContactGrid() {
  return <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">{items.map(([key, Icon]) => <ContactLink key={key} contact={contactLinks[key]} icon={Icon} />)}</div>;
}
