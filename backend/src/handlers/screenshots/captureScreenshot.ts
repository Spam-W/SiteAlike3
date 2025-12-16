import { SQSEvent } from 'aws-lambda';
import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { s3Service } from '../../services/s3Service';
import { query } from '../../services/database';

interface ScreenshotMessage {
  siteId: string;
  url: string;
  timestamp: string;
}

export async function handler(event: SQSEvent): Promise<void> {
  for (const record of event.Records) {
    const message: ScreenshotMessage = JSON.parse(record.body);
    
    console.log(`Processing screenshot for site ${message.siteId}: ${message.url}`);
    
    let browser;
    try {
      // Launch browser
      browser = await puppeteer.launch({
        args: chromium.args,
        defaultViewport: {
          width: 1920,
          height: 1080,
        },
        executablePath: await chromium.executablePath(),
        headless: chromium.headless,
      });

      const page = await browser.newPage();
      
      // Block unnecessary resources to speed up loading
      await page.setRequestInterception(true);
      page.on('request', (req) => {
        const resourceType = req.resourceType();
        if (['font', 'media', 'websocket'].includes(resourceType)) {
          req.abort();
        } else {
          req.continue();
        }
      });

      // Set timeout
      page.setDefaultNavigationTimeout(30000);

      // Navigate to URL
      await page.goto(message.url, {
        waitUntil: 'networkidle2',
      });

      // Wait a bit for any lazy-loaded content
      await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 1000)));

      // Take screenshot
      const fullScreenshot = await page.screenshot({
        type: 'webp',
        quality: 85,
        fullPage: false, // Just viewport
      }) as Buffer;

      // Generate thumbnail with sharp
      const thumbnail = await sharp(fullScreenshot)
        .resize(400, 300, {
          fit: 'cover',
          position: 'top',
        })
        .webp({ quality: 80 })
        .toBuffer();

      // Upload to S3
      const fullKey = `full/${message.siteId}.webp`;
      const thumbKey = `thumb/${message.siteId}.webp`;

      await Promise.all([
        s3Service.upload(fullKey, fullScreenshot, 'image/webp'),
        s3Service.upload(thumbKey, thumbnail, 'image/webp'),
      ]);

      // Update database
      await query(
        `UPDATE sites 
         SET screenshot_full_key = $1,
             screenshot_thumb_key = $2,
             screenshot_captured_at = NOW(),
             status = 'active'
         WHERE id = $3`,
        [fullKey, thumbKey, message.siteId]
      );

      console.log(`Successfully captured screenshot for site ${message.siteId}`);
    } catch (error) {
      console.error(`Failed to capture screenshot for site ${message.siteId}:`, error);
      
      // Mark site as having failed screenshot (could retry later)
      await query(
        `UPDATE sites 
         SET status = 'active'
         WHERE id = $1 AND status = 'pending'`,
        [message.siteId]
      );
    } finally {
      if (browser) {
        await browser.close();
      }
    }
  }
}
