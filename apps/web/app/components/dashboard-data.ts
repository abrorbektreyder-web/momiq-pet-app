export type BentoCard = {
  title: string;
  subtitle: string;
  span: string;
  href: string;
  cta: string;
};

export const cards: BentoCard[] = [
  {
    title: 'Continue Watching',
    subtitle: 'Cross-device sync and resume from exact timestamp.',
    span: 'col-span-12 md:col-span-6',
    href: '/watch',
    cta: 'Open Player'
  },
  {
    title: 'AI Discovery',
    subtitle: 'Semantic search for mood, genre, and context.',
    span: 'col-span-12 md:col-span-3',
    href: '/discover',
    cta: 'Search Movies'
  },
  {
    title: '4K Adaptive Streaming',
    subtitle: 'HLS bitrate auto-switching with premium playback.',
    span: 'col-span-12 md:col-span-3',
    href: '/watch',
    cta: 'Try Demo'
  },
  {
    title: 'Admin Insights',
    subtitle: 'Drop-off analytics and retention tracking.',
    span: 'col-span-12 md:col-span-4',
    href: '/admin',
    cta: 'Open Admin'
  },
  {
    title: 'Subscription Hub',
    subtitle: 'Stripe, PayPal, Payme, Click integrations.',
    span: 'col-span-12 md:col-span-4',
    href: '/admin',
    cta: 'Manage Plans'
  },
  {
    title: 'Content Pipeline',
    subtitle: 'Upload, transcode, and publish in one flow.',
    span: 'col-span-12 md:col-span-4',
    href: '/admin',
    cta: 'Upload Content'
  }
];
