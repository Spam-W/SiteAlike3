import puppeteer from 'puppeteer';
import * as fs from 'fs';
import * as path from 'path';

// Use process.cwd() since script is run from project root
const PROJECT_ROOT = process.cwd();

// Mock site URLs to capture (matching mockData.ts)
const mockSites = [
  { id: 'vercel', url: 'https://vercel.com', name: 'Vercel' },
  { id: 'stripe', url: 'https://stripe.com', name: 'Stripe' },
  { id: 'linear', url: 'https://linear.app', name: 'Linear' },
  { id: 'notion', url: 'https://notion.so', name: 'Notion' },
  { id: 'tailwind', url: 'https://tailwindcss.com', name: 'Tailwind CSS' },
  { id: 'figma', url: 'https://figma.com', name: 'Figma' },
  { id: 'github', url: 'https://github.com', name: 'GitHub' },
  { id: 'supabase', url: 'https://supabase.com', name: 'Supabase' },
];

const OUTPUT_DIR = path.join(PROJECT_ROOT, 'frontend/public/screenshots');

async function captureScreenshots() {
  // Create output directory if it doesn't exist
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  console.log('Launching browser...');
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  for (const site of mockSites) {
    // Skip if screenshot already exists
    const screenshotPath = path.join(OUTPUT_DIR, `${site.id}.png`);
    if (fs.existsSync(screenshotPath)) {
      console.log(`Skipping ${site.name} (already captured)`);
      continue;
    }
    
    console.log(`Capturing ${site.name} (${site.url})...`);
    
    try {
      const page = await browser.newPage();
      
      // Set viewport for full screenshot
      await page.setViewport({ width: 1280, height: 800 });
      
      // Navigate to URL with longer timeout and use domcontentloaded for faster loading
      await page.goto(site.url, { 
        waitUntil: 'domcontentloaded',
        timeout: 60000 
      });
      
      // Wait a bit for any animations/images to settle
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Capture full screenshot
      const screenshotPath = path.join(OUTPUT_DIR, `${site.id}.png`);
      await page.screenshot({ 
        path: screenshotPath,
        type: 'png',
      });
      
      // Capture thumbnail (smaller viewport)
      await page.setViewport({ width: 640, height: 400 });
      const thumbnailPath = path.join(OUTPUT_DIR, `${site.id}-thumb.png`);
      await page.screenshot({ 
        path: thumbnailPath,
        type: 'png',
      });
      
      console.log(`  ✓ Saved ${site.id}.png and ${site.id}-thumb.png`);
      
      await page.close();
    } catch (error) {
      console.error(`  ✗ Failed to capture ${site.name}:`, error instanceof Error ? error.message : error);
    }
  }

  await browser.close();
  console.log('\nDone! Screenshots saved to:', OUTPUT_DIR);
}

captureScreenshots().catch(console.error);
