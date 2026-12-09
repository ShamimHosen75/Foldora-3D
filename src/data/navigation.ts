export type NavLink = { label: string; href: string }

export const NAV_LINKS: NavLink[] = [
  { label: 'Our Story', href: '#our-story' },
  { label: 'The Bakes', href: '#bakes' },
  { label: 'Our Process', href: '#process' },
  { label: 'Visit Us', href: '#visit' },
]

/** Editable placeholders — replace with Foldora's real details. */
export const CONTACT = {
  address: ['[Street address]', '[City, Postcode]'],
  hours: [
    { days: 'Tuesday – Friday', time: '[07:00 – 16:00]' },
    { days: 'Saturday – Sunday', time: '[08:00 – 15:00]' },
    { days: 'Monday', time: 'Closed for resting dough' },
  ],
  phone: '[+00 000 000 000]',
  email: '[hello@yourdomain.com]',
  socials: [
    { label: 'Instagram', href: '#' },
    { label: 'TikTok', href: '#' },
    { label: 'Pinterest', href: '#' },
  ],
}
