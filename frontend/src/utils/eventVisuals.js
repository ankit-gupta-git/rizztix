/**
 * Deterministic editorial imagery, gradient overlays, and category metadata
 * mapped strictly in the presentation layer without altering backend schemas.
 */

export const CATEGORY_META = {
  concert: {
    label: 'Music & Concerts',
    shortLabel: 'Concert',
    accent: 'text-violet-300 border-violet-500/30 bg-violet-500/15',
    glow: 'from-violet-600/30 via-fuchsia-600/10 to-transparent',
    images: [
      'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  conference: {
    label: 'Tech & Conferences',
    shortLabel: 'Conference',
    accent: 'text-indigo-300 border-indigo-500/30 bg-indigo-500/15',
    glow: 'from-indigo-600/30 via-cyan-500/10 to-transparent',
    images: [
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1591115765373-5207764f72e7?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  sports: {
    label: 'Sports & Arenas',
    shortLabel: 'Sports',
    accent: 'text-emerald-300 border-emerald-500/30 bg-emerald-500/15',
    glow: 'from-emerald-500/30 via-teal-500/10 to-transparent',
    images: [
      'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  theatre: {
    label: 'Arts & Theatre',
    shortLabel: 'Theatre',
    accent: 'text-coral-400 border-coral-500/30 bg-coral-500/15',
    glow: 'from-coral-500/30 via-amber-500/10 to-transparent',
    images: [
      'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  workshop: {
    label: 'Workshops & Craft',
    shortLabel: 'Workshop',
    accent: 'text-sky-300 border-sky-500/30 bg-sky-500/15',
    glow: 'from-sky-500/30 via-indigo-500/10 to-transparent',
    images: [
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  other: {
    label: 'Nightlife & Culture',
    shortLabel: 'Experience',
    accent: 'text-fuchsia-300 border-fuchsia-500/30 bg-fuchsia-500/15',
    glow: 'from-fuchsia-500/30 via-violet-500/10 to-transparent',
    images: [
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
    ],
  },
};

function hashString(str = '') {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

/**
 * Returns deterministic visual styling & curated cover photo for an event.
 */
export function getEventVisual(event = {}) {
  const key = String(event.category || 'other').toLowerCase();
  const meta = CATEGORY_META[key] || CATEGORY_META.other;
  const seed = hashString(event.eventCode || event.name || event.id || 'event');
  const imageUrl = meta.images[seed % meta.images.length];

  return {
    ...meta,
    imageUrl,
  };
}
