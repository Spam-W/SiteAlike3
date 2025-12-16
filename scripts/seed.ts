import { Pool } from 'pg';
import { seedTags } from './data/tags';
import { seedSites } from './data/sites';

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'sitealike',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

async function seed() {
  const client = await pool.connect();
  
  try {
    console.log('🌱 Starting database seeding...\n');

    await client.query('BEGIN');

    // Clear existing data
    console.log('🧹 Clearing existing data...');
    await client.query('DELETE FROM site_tags');
    await client.query('DELETE FROM sites');
    await client.query('DELETE FROM tags');
    await client.query('DELETE FROM users WHERE email != $1', ['admin@sitealike.com']);

    // Create admin user if not exists
    console.log('👤 Creating admin user...');
    const adminResult = await client.query(
      `INSERT INTO users (id, username, email, role, created_at, updated_at)
       VALUES (gen_random_uuid(), 'admin', 'admin@sitealike.com', 'admin', NOW(), NOW())
       ON CONFLICT (email) DO UPDATE SET role = 'admin'
       RETURNING id`
    );
    const adminId = adminResult.rows[0].id;

    // Insert tags
    console.log(`📏 Inserting ${seedTags.length} tags...`);
    const tagIdMap = new Map<string, string>();

    for (const tag of seedTags) {
      const result = await client.query(
        `INSERT INTO tags (id, name, category, description, usage_count, created_at, updated_at)
         VALUES (gen_random_uuid(), $1, $2, $3, 0, NOW(), NOW())
         RETURNING id`,
        [tag.name, tag.category, tag.description || null]
      );
      tagIdMap.set(tag.name, result.rows[0].id);
    }
    console.log(`   ✓ Inserted ${tagIdMap.size} tags`);

    // Insert sites
    console.log(`🌐 Inserting ${seedSites.length} sites...`);
    let sitesInserted = 0;
    let tagsLinked = 0;

    for (const site of seedSites) {
      const siteResult = await client.query(
        `INSERT INTO sites (id, name, url, description, rating, status, submitted_by, view_count, favorites_count, created_at, updated_at)
         VALUES (gen_random_uuid(), $1, $2, $3, $4, 'approved', $5, $6, $7, NOW(), NOW())
         RETURNING id`,
        [
          site.name,
          site.url,
          site.description,
          site.rating,
          adminId,
          Math.floor(Math.random() * 1000), // Random view count
          Math.floor(Math.random() * 100),  // Random favorites count
        ]
      );
      const siteId = siteResult.rows[0].id;
      sitesInserted++;

      // Link tags to site
      for (const tagName of site.tags) {
        const tagId = tagIdMap.get(tagName);
        if (tagId) {
          await client.query(
            `INSERT INTO site_tags (site_id, tag_id)
             VALUES ($1, $2)
             ON CONFLICT DO NOTHING`,
            [siteId, tagId]
          );
          tagsLinked++;
        } else {
          console.warn(`   ⚠ Tag not found: ${tagName}`);
        }
      }
    }
    console.log(`   ✓ Inserted ${sitesInserted} sites`);
    console.log(`   ✓ Linked ${tagsLinked} tag associations`);

    // Update tag usage counts
    console.log('📊 Updating tag usage counts...');
    await client.query(`
      UPDATE tags t
      SET usage_count = (
        SELECT COUNT(*) FROM site_tags st WHERE st.tag_id = t.id
      )
    `);

    await client.query('COMMIT');

    console.log('\n✅ Seeding completed successfully!');
    console.log(`   • ${seedTags.length} tags`);
    console.log(`   • ${seedSites.length} sites`);
    console.log(`   • ${tagsLinked} tag-site associations`);

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Seeding failed:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
