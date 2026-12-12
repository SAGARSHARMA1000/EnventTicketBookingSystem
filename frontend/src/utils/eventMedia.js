const CATEGORY_MEDIA = {
  concert: {
    image:
      'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=900&q=80',
    badgeClass: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/30',
    gradient: 'from-fuchsia-600/30 via-purple-600/20 to-slate-900',
  },
  conference: {
    image:
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80',
    badgeClass: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
    gradient: 'from-sky-600/30 via-indigo-600/20 to-slate-900',
  },
  sports: {
    image:
      'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=900&q=80',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    gradient: 'from-emerald-600/30 via-teal-600/20 to-slate-900',
  },
  theatre: {
    image:
      'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=900&q=80',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    gradient: 'from-amber-600/30 via-rose-600/20 to-slate-900',
  },
};

const DEFAULT_MEDIA = {
  image:
    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80',
  badgeClass: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
  gradient: 'from-indigo-600/30 via-violet-600/20 to-slate-900',
};

// export const HERO_VIDEO_URL =
//   'https://assets.mixkit.co/videos/preview/mixkit-crowd-at-a-concert-with-lights-4429-large.mp4';
export const HERO_VIDEO_URL ='assets\video1.mp4';

export const HERO_POSTER_URL =
  'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1400&q=80';

export const HERO_CAROUSEL_ITEMS = [
  {
    id: 'concert',
    title: 'Live Concerts',
    subtitle: 'Arena & Festival Passes',
    image: CATEGORY_MEDIA.concert.image,
  },
  {
    id: 'conference',
    title: 'Tech Conferences',
    subtitle: 'Summits & Workshops',
    image: CATEGORY_MEDIA.conference.image,
  },
  {
    id: 'sports',
    title: 'Championship Sports',
    subtitle: 'Stadium & Finals Seats',
    image: CATEGORY_MEDIA.sports.image,
  },
  {
    id: 'theatre',
    title: 'Theatre & Arts',
    subtitle: 'Premieres & Orchestra',
    image: CATEGORY_MEDIA.theatre.image,
  },
];

export const AUTH_BG_VIDEO_URL =
  'https://assets.mixkit.co/videos/preview/mixkit-stage-lights-at-a-rock-concert-4430-large.mp4';

export function getCategoryMedia(category) {
  const key = String(category || '').toLowerCase().trim();
  return CATEGORY_MEDIA[key] || DEFAULT_MEDIA;
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(Number(amount || 0));
}

export function formatDateTime(isoString) {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(isoString));
}
