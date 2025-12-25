export const PLATFORMS = [
  { key: 'kick', label: 'Kick' },
  { key: 'twitch', label: 'Twitch' },
  { key: 'youtube', label: 'YouTube' },
  { key: 'tiktok', label: 'TikTok' },
  { key: 'instagram', label: 'Instagram' }
]

function id(prefix) {
  return `${prefix}_${Math.random().toString(16).slice(2)}${Date.now().toString(16)}`
}

export const db = {
  users: [
    {
      id: 'u_demo_1',
      name: 'Demo User',
      email: 'demo@user.com',
      password: 'demo123',
      isAdmin: false,
      verified: false,
      followers: 1280,
      avatar: 'https://api.dicebear.com/9.x/thumbs/svg?seed=DemoUser',
      bio: 'Streamer & viewer in one place.',
      primaryPlatform: 'kick',
      socials: {
        kick: 'https://kick.com/bariskick',
        twitch: 'https://twitch.tv/nightcoder',
        youtube: 'https://youtube.com/@gamelabtr',
        instagram: 'https://instagram.com/',
        tiktok: 'https://tiktok.com/'
      }
    },
    {
      id: 'u_admin_1',
      name: 'StreamFlow Admin',
      email: 'admin@streamflow.dev',
      password: 'admin123',
      isAdmin: true,
      verified: true,
      followers: 0,
      avatar: 'https://api.dicebear.com/9.x/thumbs/svg?seed=StreamFlowAdmin',
      bio: 'Admin console user.',
      primaryPlatform: 'kick',
      socials: {
        kick: 'https://kick.com/',
        twitch: 'https://twitch.tv/',
        youtube: 'https://youtube.com/',
        instagram: 'https://instagram.com/',
        tiktok: 'https://tiktok.com/'
      }
    },
    {
      id: 'u_2',
      name: 'NightCoder',
      email: 'nightcoder@example.com',
      password: 'demo123',
      isAdmin: false,
      verified: true,
      followers: 18450,
      avatar: 'https://api.dicebear.com/9.x/thumbs/svg?seed=NightCoder',
      bio: 'React + system design streams.',
      primaryPlatform: 'twitch',
      socials: {
        twitch: 'https://twitch.tv/nightcoder',
        kick: 'https://kick.com/nightcoder',
        youtube: 'https://youtube.com/@nightcoder',
        instagram: 'https://instagram.com/nightcoder',
        tiktok: ''
      }
    },
    {
      id: 'u_3',
      name: 'GameLabTR',
      email: 'gamelabtr@example.com',
      password: 'demo123',
      isAdmin: false,
      verified: false,
      followers: 6200,
      avatar: 'https://api.dicebear.com/9.x/thumbs/svg?seed=GameLabTR',
      bio: 'Ranked grind & community games.',
      primaryPlatform: 'youtube',
      socials: {
        youtube: 'https://youtube.com/@gamelabtr',
        twitch: '',
        kick: 'https://kick.com/gamelabtr',
        instagram: 'https://instagram.com/gamelabtr',
        tiktok: 'https://tiktok.com/@gamelabtr'
      }
    },
    {
      id: 'u_4',
      name: 'MorningVibes',
      email: 'morningvibes@example.com',
      password: 'demo123',
      isAdmin: false,
      verified: false,
      followers: 910,
      avatar: 'https://api.dicebear.com/9.x/thumbs/svg?seed=MorningVibes',
      bio: 'LoFi mornings and focus sessions.',
      primaryPlatform: 'kick',
      socials: {
        kick: 'https://kick.com/morningvibes',
        twitch: '',
        youtube: '',
        instagram: 'https://instagram.com/morningvibes',
        tiktok: ''
      }
    }
  ],

  // widget blocks shown on public profile (image + link)
  widgets: {
    u_demo_1: [
      { id: 'w1', imageUrl: 'https://picsum.photos/seed/donate1/600/350', linkUrl: 'https://buymeacoffee.com/' },
      { id: 'w2', imageUrl: 'https://picsum.photos/seed/sponsor1/600/350', linkUrl: 'https://example.com/sponsor' },
      { id: 'w3', imageUrl: 'https://picsum.photos/seed/discord1/600/350', linkUrl: 'https://discord.com/' },
      { id: 'w4', imageUrl: 'https://picsum.photos/seed/merch1/600/350', linkUrl: 'https://example.com/merch' }
    ],
    u_2: [
      { id: 'w5', imageUrl: 'https://picsum.photos/seed/nightcoder1/600/350', linkUrl: 'https://twitch.tv/nightcoder' },
      { id: 'w6', imageUrl: 'https://picsum.photos/seed/nightcoder2/600/350', linkUrl: 'https://github.com/' }
    ],
    u_3: [],
    u_4: []
  },

  // userId -> followedUserId
  follows: [
    { userId: 'u_demo_1', followedUserId: 'u_2' },
    { userId: 'u_demo_1', followedUserId: 'u_4' }
  ],

  // events are date-based (YYYY-MM-DD) + start/end
  events: [
    { id: 'ev1', userId: 'u_4', date: '2025-12-26', start: '09:00', end: '11:00', title: 'Morning LoFi', content: 'Focus + music', platform: 'kick', url: 'https://kick.com/morningvibes' },
    { id: 'ev2', userId: 'u_2', date: '2025-12-26', start: '20:00', end: '22:00', title: 'React Live Coding', content: 'Building a mini app', platform: 'twitch', url: 'https://twitch.tv/nightcoder' },
    { id: 'ev3', userId: 'u_3', date: '2025-12-27', start: '18:00', end: '20:00', title: 'Ranked Grind', content: 'Tryhard mode', platform: 'youtube', url: 'https://youtube.com/@gamelabtr' },
    { id: 'ev4', userId: 'u_demo_1', date: '2025-12-28', start: '22:00', end: '00:00', title: 'This or That', content: 'Etkileşim gecesi', platform: 'kick', url: 'https://kick.com/bariskick' }
  ],

  // live: userId -> { isLive, startedAt }
  live: {
    u_4: { isLive: true, startedAt: Date.now() - 1000 * 60 * 25 }
  },

  bans: {
    // userId: { reason, at }
  },

  // email -> true (used to block re-registration while banned)
  bannedEmails: {
    // 'spammer@example.com': true
  },

  errors: [
    { id: id('err'), at: Date.now() - 1000 * 60 * 50, type: 'notification', message: 'Email provider timeout (simulated)', severity: 'warn' },
    { id: id('err'), at: Date.now() - 1000 * 60 * 10, type: 'api', message: 'Rate limit spike (simulated)', severity: 'info' }
  ],

  featuredRules: {
    // scoring weights
    wMonthlyStreams: 8,
    wProfileCompletion: 0.4, // completion is 0-100
    wVerified: 30,
    wFollowers: 0.002, // followers number multiplier
    threshold: 45,

    // feature eligibility filters
    minMonthlyStreams: 2,
    minProfileCompletion: 40,
    minFollowers: 200
  },

  _id: id
}
