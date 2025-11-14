/**
 * Migration script to move organization data from User.professionalDetails
 * to the new Organization model
 * 
 * Run this script once to migrate existing data:
 * npm run migrate:organizations
 * OR
 * npx tsx scripts/migrate-organizations.ts
 */

import { config } from 'dotenv'
import { resolve } from 'path'
import mongoose from 'mongoose'
import User from '../models/User'
import Organization from '../models/Organization'

// Load environment variables from .env.local or .env
config({ path: resolve(process.cwd(), '.env.local') })
config({ path: resolve(process.cwd(), '.env') })

async function migrateOrganizations() {
  try {
    // Connect to MongoDB using the same logic as lib/mongodb.ts
    const mongoUri = process.env.MONGODB_URI || 'mongodb+srv://fyp_dev_database:fyphire@fyphire-dev.hhijlmg.mongodb.net/gig-app?retryWrites=true&w=majority&appName=FYPHire-dev'
    
    if (!mongoUri) {
      throw new Error('MONGODB_URI environment variable is not set')
    }
    
    await mongoose.connect(mongoUri)
    console.log('✅ Connected to MongoDB')
    
    // Find all users with organization data in professionalDetails
    const usersWithOrgs = await User.find({
      'professionalDetails.organizationId': { $exists: true, $ne: null }
    }).select('_id professionalDetails').lean()
    
    console.log(`Found ${usersWithOrgs.length} users with organization data`)
    
    let migrated = 0
    let skipped = 0
    let errors = 0
    
    for (const user of usersWithOrgs as any[]) {
      try {
        // Type assertion to access legacy fields that may still exist in database
        const professionalDetails = user.professionalDetails as any
        const orgId = professionalDetails?.organizationId
        // Use organizationName if available, otherwise fall back to companyName
        const orgName = professionalDetails?.organizationName || professionalDetails?.companyName
        const orgStatus = professionalDetails?.organizationStatus || 'active'
        
        console.log(`Processing user ${user._id}:`, {
          orgId,
          orgName,
          hasOrganizationName: !!professionalDetails?.organizationName,
          hasCompanyName: !!professionalDetails?.companyName
        })
        
        if (!orgId) {
          console.log(`⚠️  Skipping user ${user._id}: missing organizationId`)
          skipped++
          continue
        }
        
        if (!orgName) {
          console.log(`⚠️  Skipping user ${user._id}: missing organizationName and companyName`)
          skipped++
          continue
        }
        
        // Check if organization already exists
        const existingOrg = await Organization.findOne({ organizationId: orgId })
        
        if (existingOrg) {
          console.log(`⏭️  Organization ${orgId} already exists, skipping`)
          skipped++
          continue
        }
        
        // Create new Organization document
        const organization = await Organization.create({
          organizationId: orgId,
          name: orgName,
          website: user.professionalDetails?.companyWebsite,
          email: user.professionalDetails?.companyEmail,
          status: orgStatus as 'active' | 'inactive' | 'suspended',
          ownerId: user._id
        })
        
        console.log(`✅ Created organization: ${orgName} (${orgId})`)
        
        // Remove organizationName and organizationStatus from user's professionalDetails
        await User.findByIdAndUpdate(user._id, {
          $unset: {
            'professionalDetails.organizationName': '',
            'professionalDetails.organizationStatus': ''
          }
        })
        
        console.log(`✅ Cleaned up user ${user._id} professionalDetails`)
        migrated++
        
      } catch (error) {
        console.error(`❌ Error migrating user ${user._id}:`, error)
        errors++
      }
    }
    
    console.log('\n📊 Migration Summary:')
    console.log(`   ✅ Migrated: ${migrated}`)
    console.log(`   ⏭️  Skipped: ${skipped}`)
    console.log(`   ❌ Errors: ${errors}`)
    console.log(`   📝 Total: ${usersWithOrgs.length}`)
    
    await mongoose.disconnect()
    console.log('\n✅ Migration completed')
    
  } catch (error) {
    console.error('❌ Migration failed:', error)
    process.exit(1)
  }
}

// Run migration
migrateOrganizations()

