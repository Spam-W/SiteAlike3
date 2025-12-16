export interface SeedSite {
  name: string;
  url: string;
  description: string;
  tags: string[];
  rating: 'safe' | 'questionable' | 'explicit';
}

export const seedSites: SeedSite[] = [
  // Developer Tools (10)
  {
    name: 'GitHub',
    url: 'https://github.com',
    description: 'The world\'s leading software development platform. Host and review code, manage projects, and build software.',
    tags: ['developer_tools', 'open_source', 'collaboration', 'version_control', 'api', 'popular', 'trusted', 'dark_mode', 'teams', 'featured'],
    rating: 'safe',
  },
  {
    name: 'Stack Overflow',
    url: 'https://stackoverflow.com',
    description: 'The largest online community for developers to learn, share knowledge, and build their careers.',
    tags: ['developer_tools', 'forum', 'free', 'search', 'popular', 'trusted', 'web', 'beginners', 'classic_site'],
    rating: 'safe',
  },
  {
    name: 'CodePen',
    url: 'https://codepen.io',
    description: 'An online code editor and learning environment for front-end web development.',
    tags: ['developer_tools', 'free', 'freemium', 'web', 'responsive', 'collaboration', 'popular', 'real_time', 'beginners'],
    rating: 'safe',
  },
  {
    name: 'Vercel',
    url: 'https://vercel.com',
    description: 'Deploy web projects with the best frontend developer experience.',
    tags: ['developer_tools', 'serverless', 'react', 'freemium', 'minimalist', 'modern', 'saas', 'popular', 'featured'],
    rating: 'safe',
  },
  {
    name: 'Netlify',
    url: 'https://netlify.com',
    description: 'Build and deploy modern web projects. Automate your workflow from Git.',
    tags: ['developer_tools', 'serverless', 'freemium', 'integrations', 'popular', 'saas', 'teams', 'trusted'],
    rating: 'safe',
  },
  {
    name: 'Railway',
    url: 'https://railway.app',
    description: 'Infrastructure, instantly. Develop, deploy, and scale your apps with ease.',
    tags: ['developer_tools', 'serverless', 'freemium', 'minimalist', 'modern', 'saas', 'new', 'innovative'],
    rating: 'safe',
  },
  {
    name: 'Linear',
    url: 'https://linear.app',
    description: 'The issue tracking tool you\'ll enjoy using. Linear helps streamline software projects.',
    tags: ['developer_tools', 'productivity', 'minimalist', 'dark_mode', 'keyboard_shortcuts', 'modern', 'teams', 'premium', 'elegant'],
    rating: 'safe',
  },
  {
    name: 'Raycast',
    url: 'https://raycast.com',
    description: 'A blazingly fast, totally extendable launcher for macOS.',
    tags: ['developer_tools', 'productivity', 'desktop', 'free', 'keyboard_shortcuts', 'customizable', 'modern', 'popular'],
    rating: 'safe',
  },
  {
    name: 'DevDocs',
    url: 'https://devdocs.io',
    description: 'Fast, offline, and free documentation browser for developers.',
    tags: ['developer_tools', 'documentation', 'free', 'open_source', 'offline', 'pwa', 'search', 'hidden_gem'],
    rating: 'safe',
  },
  {
    name: 'Excalidraw',
    url: 'https://excalidraw.com',
    description: 'Virtual whiteboard for sketching hand-drawn like diagrams.',
    tags: ['developer_tools', 'design_tools', 'free', 'open_source', 'collaboration', 'minimalist', 'web', 'innovative'],
    rating: 'safe',
  },

  // Design Tools (8)
  {
    name: 'Figma',
    url: 'https://figma.com',
    description: 'The collaborative interface design tool. Design, prototype, and gather feedback.',
    tags: ['design_tools', 'collaboration', 'freemium', 'real_time', 'popular', 'web', 'professional', 'teams', 'featured'],
    rating: 'safe',
  },
  {
    name: 'Dribbble',
    url: 'https://dribbble.com',
    description: 'The leading destination to find and showcase creative work.',
    tags: ['design_tools', 'portfolio', 'social', 'colorful', 'artistic', 'popular', 'freemium', 'trusted'],
    rating: 'safe',
  },
  {
    name: 'Behance',
    url: 'https://behance.net',
    description: 'Showcase and discover creative work from around the world.',
    tags: ['design_tools', 'portfolio', 'social', 'free', 'popular', 'trusted', 'professional', 'classic_site'],
    rating: 'safe',
  },
  {
    name: 'Coolors',
    url: 'https://coolors.co',
    description: 'The super fast color palette generator. Create beautiful color schemes.',
    tags: ['design_tools', 'free', 'freemium', 'colorful', 'minimalist', 'export', 'web', 'popular'],
    rating: 'safe',
  },
  {
    name: 'Unsplash',
    url: 'https://unsplash.com',
    description: 'Beautiful, free images and photos that you can download and use for any project.',
    tags: ['design_tools', 'free', 'popular', 'search', 'minimalist', 'api', 'trusted', 'featured'],
    rating: 'safe',
  },
  {
    name: 'Pexels',
    url: 'https://pexels.com',
    description: 'Free stock photos and videos you can use everywhere.',
    tags: ['design_tools', 'free', 'video', 'search', 'popular', 'api', 'trusted'],
    rating: 'safe',
  },
  {
    name: 'Iconify',
    url: 'https://iconify.design',
    description: 'All popular icon sets, one framework. Over 150,000 open source icons.',
    tags: ['design_tools', 'free', 'open_source', 'search', 'api', 'web', 'minimalist', 'hidden_gem'],
    rating: 'safe',
  },
  {
    name: 'Rive',
    url: 'https://rive.app',
    description: 'Create and ship beautiful animations to any platform.',
    tags: ['design_tools', 'animated', 'freemium', 'cross_platform', 'modern', 'innovative', 'professional'],
    rating: 'safe',
  },

  // Productivity (7)
  {
    name: 'Notion',
    url: 'https://notion.so',
    description: 'All-in-one workspace. Write, plan, collaborate, and get organized.',
    tags: ['productivity', 'collaboration', 'freemium', 'dark_mode', 'popular', 'customizable', 'teams', 'featured'],
    rating: 'safe',
  },
  {
    name: 'Obsidian',
    url: 'https://obsidian.md',
    description: 'A powerful knowledge base that works on local Markdown files.',
    tags: ['productivity', 'free', 'offline', 'desktop', 'dark_mode', 'customizable', 'self_hosted', 'popular'],
    rating: 'safe',
  },
  {
    name: 'Todoist',
    url: 'https://todoist.com',
    description: 'Organize work and life with the world\'s #1 task manager.',
    tags: ['productivity', 'freemium', 'mobile', 'cross_platform', 'integrations', 'popular', 'trusted', 'minimalist'],
    rating: 'safe',
  },
  {
    name: 'Calendly',
    url: 'https://calendly.com',
    description: 'Free online appointment scheduling software. Schedule meetings without the back-and-forth.',
    tags: ['productivity', 'freemium', 'integrations', 'professional', 'saas', 'popular', 'trusted'],
    rating: 'safe',
  },
  {
    name: 'Grammarly',
    url: 'https://grammarly.com',
    description: 'AI-powered writing assistant that helps you write clear, mistake-free text.',
    tags: ['productivity', 'ai_powered', 'freemium', 'chrome_extension', 'popular', 'trusted', 'professional'],
    rating: 'safe',
  },
  {
    name: 'Loom',
    url: 'https://loom.com',
    description: 'Record quick videos of your screen and camera. An essential tool for async communication.',
    tags: ['productivity', 'video', 'freemium', 'collaboration', 'teams', 'popular', 'chrome_extension'],
    rating: 'safe',
  },
  {
    name: 'Miro',
    url: 'https://miro.com',
    description: 'The online collaborative whiteboard platform to bring teams together.',
    tags: ['productivity', 'collaboration', 'freemium', 'real_time', 'teams', 'popular', 'professional'],
    rating: 'safe',
  },

  // Education & Learning (5)
  {
    name: 'freeCodeCamp',
    url: 'https://freecodecamp.org',
    description: 'Learn to code for free. Build projects and earn certifications.',
    tags: ['education', 'free', 'tutorial', 'beginners', 'popular', 'open_source', 'web', 'trusted', 'featured'],
    rating: 'safe',
  },
  {
    name: 'Khan Academy',
    url: 'https://khanacademy.org',
    description: 'Free online courses, lessons, and practice in math, science, and more.',
    tags: ['education', 'free', 'video', 'tutorial', 'beginners', 'students', 'popular', 'trusted'],
    rating: 'safe',
  },
  {
    name: 'Codecademy',
    url: 'https://codecademy.com',
    description: 'Learn to code interactively, for free. Start learning programming languages today.',
    tags: ['education', 'freemium', 'tutorial', 'beginners', 'popular', 'web', 'professional'],
    rating: 'safe',
  },
  {
    name: 'Brilliant',
    url: 'https://brilliant.org',
    description: 'Build quantitative skills in math, science, and computer science with hands-on lessons.',
    tags: ['education', 'premium', 'animated', 'playful', 'mobile', 'innovative', 'students'],
    rating: 'safe',
  },
  {
    name: 'Exercism',
    url: 'https://exercism.org',
    description: 'Develop fluency in 67 programming languages with practice exercises and mentoring.',
    tags: ['education', 'free', 'open_source', 'beginners', 'advanced', 'cli', 'hidden_gem'],
    rating: 'safe',
  },

  // News & Information (5)
  {
    name: 'Hacker News',
    url: 'https://news.ycombinator.com',
    description: 'Social news website focusing on computer science and entrepreneurship.',
    tags: ['news', 'forum', 'free', 'minimalist', 'developer_tools', 'popular', 'trusted', 'classic_site'],
    rating: 'safe',
  },
  {
    name: 'The Verge',
    url: 'https://theverge.com',
    description: 'Technology news, reviews, and features. Covering science, entertainment, and culture.',
    tags: ['news', 'entertainment', 'free', 'modern', 'bold', 'video', 'popular', 'trusted'],
    rating: 'safe',
  },
  {
    name: 'Product Hunt',
    url: 'https://producthunt.com',
    description: 'The best new products in tech. Discover and share new startups and products.',
    tags: ['news', 'social', 'free', 'new', 'popular', 'web', 'innovative', 'featured'],
    rating: 'safe',
  },
  {
    name: 'TechCrunch',
    url: 'https://techcrunch.com',
    description: 'Reporting on the business of technology, startups, venture capital, and Silicon Valley.',
    tags: ['news', 'free', 'popular', 'trusted', 'professional', 'video', 'classic_site'],
    rating: 'safe',
  },
  {
    name: 'Lobsters',
    url: 'https://lobste.rs',
    description: 'A computing-focused community centered around link aggregation and discussion.',
    tags: ['news', 'forum', 'free', 'minimalist', 'developer_tools', 'hidden_gem', 'indie'],
    rating: 'safe',
  },

  // AI Tools (5)
  {
    name: 'ChatGPT',
    url: 'https://chat.openai.com',
    description: 'An AI assistant trained by OpenAI. Have conversations, get answers, and explore ideas.',
    tags: ['ai_powered', 'freemium', 'popular', 'innovative', 'productivity', 'modern', 'featured', 'trending'],
    rating: 'safe',
  },
  {
    name: 'Claude',
    url: 'https://claude.ai',
    description: 'AI assistant by Anthropic. Helpful, harmless, and honest conversations.',
    tags: ['ai_powered', 'freemium', 'popular', 'innovative', 'productivity', 'minimalist', 'new'],
    rating: 'safe',
  },
  {
    name: 'Midjourney',
    url: 'https://midjourney.com',
    description: 'AI art generator. Create stunning images from text descriptions.',
    tags: ['ai_powered', 'premium', 'artistic', 'innovative', 'design_tools', 'popular', 'trending'],
    rating: 'safe',
  },
  {
    name: 'Perplexity',
    url: 'https://perplexity.ai',
    description: 'AI-powered answer engine. Get instant answers with cited sources.',
    tags: ['ai_powered', 'freemium', 'search', 'modern', 'innovative', 'minimalist', 'new'],
    rating: 'safe',
  },
  {
    name: 'Hugging Face',
    url: 'https://huggingface.co',
    description: 'The AI community building the future. Access and share machine learning models.',
    tags: ['ai_powered', 'developer_tools', 'open_source', 'free', 'collaboration', 'api', 'popular', 'advanced'],
    rating: 'safe',
  },

  // Entertainment & Media (5)
  {
    name: 'Spotify',
    url: 'https://spotify.com',
    description: 'Digital music streaming service. Millions of songs, podcasts, and videos.',
    tags: ['entertainment', 'freemium', 'mobile', 'cross_platform', 'popular', 'podcast', 'trusted', 'dark_mode'],
    rating: 'safe',
  },
  {
    name: 'YouTube',
    url: 'https://youtube.com',
    description: 'The world\'s largest video sharing platform. Watch, share, and upload videos.',
    tags: ['entertainment', 'video', 'free', 'popular', 'trusted', 'mobile', 'api', 'classic_site'],
    rating: 'safe',
  },
  {
    name: 'Twitch',
    url: 'https://twitch.tv',
    description: 'Live streaming platform for gamers and creators.',
    tags: ['entertainment', 'video', 'real_time', 'freemium', 'social', 'popular', 'dark_mode'],
    rating: 'safe',
  },
  {
    name: 'Letterboxd',
    url: 'https://letterboxd.com',
    description: 'Social film discovery platform. Rate, review, and share films.',
    tags: ['entertainment', 'social', 'freemium', 'dark_mode', 'modern', 'popular', 'elegant'],
    rating: 'safe',
  },
  {
    name: 'Last.fm',
    url: 'https://last.fm',
    description: 'Track the music you listen to. Get personalized music recommendations.',
    tags: ['entertainment', 'social', 'free', 'api', 'analytics', 'popular', 'classic_site'],
    rating: 'safe',
  },

  // Utilities & Tools (5)
  {
    name: 'TinyPNG',
    url: 'https://tinypng.com',
    description: 'Smart PNG and JPEG compression. Reduce file size while keeping quality.',
    tags: ['productivity', 'free', 'minimalist', 'web', 'api', 'popular', 'trusted'],
    rating: 'safe',
  },
  {
    name: 'Remove.bg',
    url: 'https://remove.bg',
    description: 'Remove image backgrounds automatically in 5 seconds.',
    tags: ['ai_powered', 'design_tools', 'freemium', 'web', 'api', 'popular', 'innovative'],
    rating: 'safe',
  },
  {
    name: 'Regex101',
    url: 'https://regex101.com',
    description: 'Online regex tester and debugger with detailed explanations.',
    tags: ['developer_tools', 'free', 'web', 'documentation', 'beginners', 'popular', 'hidden_gem'],
    rating: 'safe',
  },
  {
    name: 'Can I Use',
    url: 'https://caniuse.com',
    description: 'Browser support tables for modern web technologies.',
    tags: ['developer_tools', 'free', 'web', 'search', 'documentation', 'trusted', 'classic_site'],
    rating: 'safe',
  },
  {
    name: 'Squoosh',
    url: 'https://squoosh.app',
    description: 'Compress and compare images with different codecs, right in your browser.',
    tags: ['productivity', 'free', 'open_source', 'pwa', 'offline', 'web', 'google', 'hidden_gem'],
    rating: 'safe',
  },
];

// Verify we have 50 sites
console.assert(seedSites.length === 50, `Expected 50 sites, got ${seedSites.length}`);
