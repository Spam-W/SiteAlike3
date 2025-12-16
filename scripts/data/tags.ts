import type { TagCategory } from '@sitealike/shared';

export interface SeedTag {
  name: string;
  category: TagCategory;
  description?: string;
}

export const seedTags: SeedTag[] = [
  // General (10 tags)
  { name: 'free', category: 'general', description: 'Free to use without cost' },
  { name: 'open_source', category: 'general', description: 'Source code is publicly available' },
  { name: 'premium', category: 'general', description: 'Paid service or subscription required' },
  { name: 'freemium', category: 'general', description: 'Basic features free, advanced paid' },
  { name: 'beta', category: 'general', description: 'Service is in beta testing phase' },
  { name: 'new', category: 'general', description: 'Recently launched service' },
  { name: 'popular', category: 'general', description: 'Widely used and well-known' },
  { name: 'innovative', category: 'general', description: 'Introduces new or creative concepts' },
  { name: 'trusted', category: 'general', description: 'Established and reliable service' },
  { name: 'indie', category: 'general', description: 'Created by independent developers' },

  // Technology (15 tags)
  { name: 'react', category: 'technology', description: 'Built with React framework' },
  { name: 'vue', category: 'technology', description: 'Built with Vue.js framework' },
  { name: 'angular', category: 'technology', description: 'Built with Angular framework' },
  { name: 'node', category: 'technology', description: 'Uses Node.js backend' },
  { name: 'python', category: 'technology', description: 'Built with Python' },
  { name: 'rust', category: 'technology', description: 'Built with Rust programming language' },
  { name: 'golang', category: 'technology', description: 'Built with Go programming language' },
  { name: 'typescript', category: 'technology', description: 'Uses TypeScript' },
  { name: 'graphql', category: 'technology', description: 'Uses GraphQL API' },
  { name: 'rest_api', category: 'technology', description: 'Provides REST API' },
  { name: 'websocket', category: 'technology', description: 'Uses WebSocket for real-time' },
  { name: 'ai_powered', category: 'technology', description: 'Uses AI/ML technology' },
  { name: 'blockchain', category: 'technology', description: 'Uses blockchain technology' },
  { name: 'serverless', category: 'technology', description: 'Uses serverless architecture' },
  { name: 'pwa', category: 'technology', description: 'Progressive Web App' },

  // Design (10 tags)
  { name: 'minimalist', category: 'design', description: 'Clean, simple design' },
  { name: 'dark_mode', category: 'design', description: 'Supports dark mode interface' },
  { name: 'responsive', category: 'design', description: 'Works on all screen sizes' },
  { name: 'animated', category: 'design', description: 'Features animations and transitions' },
  { name: 'material_design', category: 'design', description: 'Uses Material Design principles' },
  { name: 'flat_design', category: 'design', description: 'Uses flat design style' },
  { name: '3d_graphics', category: 'design', description: 'Features 3D graphics or WebGL' },
  { name: 'accessible', category: 'design', description: 'WCAG accessibility compliant' },
  { name: 'retro', category: 'design', description: 'Retro or vintage design style' },
  { name: 'glassmorphism', category: 'design', description: 'Uses glassmorphism effects' },

  // Content (10 tags)
  { name: 'blog', category: 'content', description: 'Contains blog articles' },
  { name: 'documentation', category: 'content', description: 'Technical documentation' },
  { name: 'tutorial', category: 'content', description: 'Educational tutorials' },
  { name: 'news', category: 'content', description: 'News and current events' },
  { name: 'portfolio', category: 'content', description: 'Showcase of work' },
  { name: 'landing_page', category: 'content', description: 'Single page marketing site' },
  { name: 'wiki', category: 'content', description: 'Wiki or knowledge base' },
  { name: 'forum', category: 'content', description: 'Discussion forum' },
  { name: 'video', category: 'content', description: 'Video content' },
  { name: 'podcast', category: 'content', description: 'Podcast or audio content' },

  // Functionality (15 tags)
  { name: 'search', category: 'functionality', description: 'Has search functionality' },
  { name: 'authentication', category: 'functionality', description: 'Requires user login' },
  { name: 'notifications', category: 'functionality', description: 'Push or email notifications' },
  { name: 'real_time', category: 'functionality', description: 'Real-time updates' },
  { name: 'offline', category: 'functionality', description: 'Works offline' },
  { name: 'multi_language', category: 'functionality', description: 'Supports multiple languages' },
  { name: 'export', category: 'functionality', description: 'Data export functionality' },
  { name: 'import', category: 'functionality', description: 'Data import functionality' },
  { name: 'api', category: 'functionality', description: 'Public API available' },
  { name: 'collaboration', category: 'functionality', description: 'Multi-user collaboration' },
  { name: 'version_control', category: 'functionality', description: 'Version history and control' },
  { name: 'analytics', category: 'functionality', description: 'Built-in analytics' },
  { name: 'integrations', category: 'functionality', description: 'Third-party integrations' },
  { name: 'customizable', category: 'functionality', description: 'Highly customizable' },
  { name: 'keyboard_shortcuts', category: 'functionality', description: 'Keyboard navigation support' },

  // Industry (10 tags)
  { name: 'developer_tools', category: 'industry', description: 'Tools for developers' },
  { name: 'design_tools', category: 'industry', description: 'Tools for designers' },
  { name: 'productivity', category: 'industry', description: 'Productivity and workflow' },
  { name: 'marketing', category: 'industry', description: 'Marketing and promotion' },
  { name: 'ecommerce', category: 'industry', description: 'E-commerce and shopping' },
  { name: 'finance', category: 'industry', description: 'Finance and banking' },
  { name: 'education', category: 'industry', description: 'Education and learning' },
  { name: 'healthcare', category: 'industry', description: 'Healthcare and medical' },
  { name: 'entertainment', category: 'industry', description: 'Entertainment and media' },
  { name: 'social', category: 'industry', description: 'Social networking' },

  // Style (10 tags)
  { name: 'colorful', category: 'style', description: 'Vibrant color palette' },
  { name: 'monochrome', category: 'style', description: 'Single color scheme' },
  { name: 'modern', category: 'style', description: 'Contemporary modern design' },
  { name: 'classic', category: 'style', description: 'Traditional classic style' },
  { name: 'playful', category: 'style', description: 'Fun and playful design' },
  { name: 'professional', category: 'style', description: 'Business professional look' },
  { name: 'artistic', category: 'style', description: 'Artistic and creative' },
  { name: 'technical', category: 'style', description: 'Technical and precise' },
  { name: 'elegant', category: 'style', description: 'Elegant and refined' },
  { name: 'bold', category: 'style', description: 'Bold and striking design' },

  // Platform (10 tags)
  { name: 'web', category: 'platform', description: 'Web-based platform' },
  { name: 'mobile', category: 'platform', description: 'Mobile app available' },
  { name: 'desktop', category: 'platform', description: 'Desktop application' },
  { name: 'cross_platform', category: 'platform', description: 'Works on multiple platforms' },
  { name: 'chrome_extension', category: 'platform', description: 'Chrome browser extension' },
  { name: 'vscode_extension', category: 'platform', description: 'VS Code extension' },
  { name: 'cli', category: 'platform', description: 'Command line interface' },
  { name: 'api_only', category: 'platform', description: 'API-only service' },
  { name: 'saas', category: 'platform', description: 'Software as a Service' },
  { name: 'self_hosted', category: 'platform', description: 'Can be self-hosted' },

  // Audience (5 tags)
  { name: 'beginners', category: 'audience', description: 'Suitable for beginners' },
  { name: 'advanced', category: 'audience', description: 'For advanced users' },
  { name: 'enterprise', category: 'audience', description: 'Enterprise-focused' },
  { name: 'students', category: 'audience', description: 'For students and learners' },
  { name: 'teams', category: 'audience', description: 'Designed for team use' },

  // Meta (5 tags)
  { name: 'featured', category: 'meta', description: 'Editor\'s choice featured site' },
  { name: 'verified', category: 'meta', description: 'Verified by moderators' },
  { name: 'trending', category: 'meta', description: 'Currently trending' },
  { name: 'classic_site', category: 'meta', description: 'Well-established classic' },
  { name: 'hidden_gem', category: 'meta', description: 'Underrated hidden gem' },
];

// Verify we have 100 tags
console.assert(seedTags.length === 100, `Expected 100 tags, got ${seedTags.length}`);
