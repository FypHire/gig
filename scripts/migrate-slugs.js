/**
 * Migration script to generate slugs for existing organizations
 * Run with: node scripts/migrate-slugs.js
 */

const mongoose = require('mongoose');
require('dotenv').config({ path: '.env' });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('MONGODB_URI is not defined in .env.local');
  process.exit(1);
}

async function generateSlug(name, existingSlugs, currentId) {
  let baseSlug = name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  if (!baseSlug) {
    baseSlug = 'organization';
  }

  let slug = baseSlug;
  let counter = 1;

  // Check for uniqueness
  while (existingSlugs.has(slug)) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
}

async function migrateOrganizationSlugs() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected successfully!\n');

    const db = mongoose.connection.db;
    const collection = db.collection('organizations');

    // Find all organizations without slugs or with empty slugs
    const orgsWithoutSlugs = await collection.find({
      $or: [
        { slug: { $exists: false } },
        { slug: null },
        { slug: '' }
      ]
    }).toArray();

    if (orgsWithoutSlugs.length === 0) {
      console.log('All organizations already have slugs!');
      await mongoose.disconnect();
      return;
    }

    console.log(`Found ${orgsWithoutSlugs.length} organizations without slugs.\n`);

    // Get all existing slugs to ensure uniqueness
    const existingOrgs = await collection.find({ slug: { $exists: true, $ne: null, $ne: '' } }).toArray();
    const existingSlugs = new Set(existingOrgs.map(org => org.slug));

    let updated = 0;
    let failed = 0;

    for (const org of orgsWithoutSlugs) {
      try {
        const slug = await generateSlug(org.name || 'organization', existingSlugs, org._id);
        
        await collection.updateOne(
          { _id: org._id },
          { $set: { slug: slug } }
        );

        existingSlugs.add(slug); // Add to set for uniqueness checking
        updated++;
        console.log(`✓ Updated: "${org.name}" → slug: "${slug}"`);
      } catch (err) {
        failed++;
        console.error(`✗ Failed to update: "${org.name}"`, err.message);
      }
    }

    console.log(`\n========================================`);
    console.log(`Migration Complete!`);
    console.log(`Updated: ${updated} organizations`);
    console.log(`Failed: ${failed} organizations`);
    console.log(`========================================\n`);

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrateOrganizationSlugs();
