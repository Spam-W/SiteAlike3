/**
 * Script to capture screenshots of mock sites using Puppeteer
 * 
 * Usage: npx tsx scripts/captureScreenshots.ts
 * 
 * Prerequisites:
 *   npm install puppeteer --save-dev (in root or scripts folder)
 */

import puppeteer from 'puppeteer';
import * as fs from 'fs';
import * as path from 'path';

// Mock sites URLs to capture
const sites = [
  { id: '1', url: 'https://vercel.com', name: 'vercel' },
  { id: '2', url: 'https://stripe.com', name: 'stripe' },
  { id: '3', url: 'https://linear.app', name: 'linear' },
  { id: '4', url: 'https://notion.so', name: 'notion' },
  { id: '5', url: 'https://tailwindcss.com', name: 'tailwind' },
  { id: '6', url: 'https://figma.com', name: 'figma' },
  { id: '7', url: 'https://github.com', name: 'github' },
  { id: '8', url: 'https://supabase.com', name: 'supabase' },
];

const OUTPUT_DIR = path.join(__dirname, '..', 'frontend', 'public', 'screenshots');

async function captureScreenshots() {
  // Create output directory
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  console.log('Launching browser...');
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  for (const site of sites) {
    console.log(`\nCapturing ${site.name} (${site.url})...`);
    
    try {
      const page = await browser.newPage();
      
      // Set viewport for full screenshot
      await page.setViewport({ width: 1920, height: 1080 });
      
      // Navigate to the page
      await page.goto(site.url, { 
        waitUntil: 'networkidle2',
        timeout: 30000,
      });
      
      // Wait a bit for animations to settle
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Capture full screenshot
      const fullPath = path.join(OUTPUT_DIR, `${site.name}-full.png`);
      await page.screenshot({ 
        path: fullPath,
        type: 'png',
      });
      console.log(`  ✓ Full: ${fullPath}`);
      
      // Resize viewport for thumbnail
      await page.setViewport({ width: 1200, height: 900 });
      
      // Capture thumbnail
      const thumbPath = path.join(OUTPUT_DIR, `${site.name}-thumb.png`);
      await page.screenshot({ 
        path: thumbPath,
        type: 'png',
      });
      console.log(`  ✓ Thumb: ${thumbPath}`);
      
      await page.close();
    } catch (error) {
      console.error(`  ✗ Failed to capture ${site.name}:`, error);
    }
  }

  await browser.close();
  
  console.log('\n✅ Screenshots captured successfully!');
  console.log(`Output directory: ${OUTPUT_DIR}`);
  console.log('\nUpdate mockData.ts with local paths:');
  console.log('  screenshotUrl: "/screenshots/vercel-full.png"');
  console.log('  thumbnailUrl: "/screenshots/vercel-thumb.png"');
}

captureScreenshots().catch(console.error);
