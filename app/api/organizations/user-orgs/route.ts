import { NextRequest, NextResponse } from 'next/server';
import { initBaseAuth } from '@propelauth/node';
import connectDB from '../../../../lib/mongodb';
import User from '../../../../models/User';
import Organization from '../../../../models/Organization';

export const dynamic = 'force-dynamic'

// GET /api/organizations/user-orgs - Get user's organizations
export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get('userId');
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    await connectDB();
    
    // Find the user to get their authId
    const user = await User.findOne({ _id: userId }).select('authId email professionalDetails');
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    if (!user.authId) {
      return NextResponse.json(
        { error: 'User missing PropelAuth ID' },
        { status: 400 }
      );
    }

    const authUrl = process.env.NEXT_PUBLIC_PROPELAUTH_AUTH_URL;
    const apiKey = process.env.NEXT_PUBLIC_PROPELAUTH_API_KEY;
    
    if (!authUrl || !apiKey) {
      return NextResponse.json(
        { error: 'PropelAuth configuration missing' },
        { status: 500 }
      );
    }
    
    // Initialize PropelAuth client
    const client = initBaseAuth({
      authUrl: authUrl,
      apiKey: apiKey,
    });
    
    // Get user's owned organization from database
    const userOwnedOrg = user.professionalDetails?.organizationId;
    
    // Try multiple methods to fetch user's organizations from PropelAuth
    let organizations: any[] = [];
    
    try {
      // Method 1: Try fetchUserMetadataByUserId with includeOrgs=true
      const userOrgsResponse = await client.fetchUserMetadataByUserId(user.authId, true);
      
      // Extract organizations from orgIdToOrgInfo field
      const orgIdToOrgInfo = (userOrgsResponse as any)?.orgIdToOrgInfo || {};
      organizations = Object.values(orgIdToOrgInfo).map((orgInfo: any) => ({
        orgId: orgInfo.orgId,
        roleInOrg: orgInfo.userAssignedRole,
        orgName: orgInfo.orgName
      }));
      
      console.log('Method 1 - fetchUserMetadataByUserId with includeOrgs response:', userOrgsResponse);
      console.log('Method 1 - orgIdToOrgInfo:', orgIdToOrgInfo);
      console.log('Method 1 - Extracted organizations:', organizations);
    } catch (error) {
      console.log('Method 1 failed:', error);
    }
    
    // If no organizations found, try alternative method
    if (organizations.length === 0) {
      try {
        // Method 2: Try to fetch user's organizations by searching for the user
        const userResponse = await client.fetchUserMetadataByUserId(user.authId, true);
        
        // Extract organizations from orgIdToOrgInfo field
        const orgIdToOrgInfo = (userResponse as any)?.orgIdToOrgInfo || {};
        organizations = Object.values(orgIdToOrgInfo).map((orgInfo: any) => ({
          orgId: orgInfo.orgId,
          roleInOrg: orgInfo.userAssignedRole,
          orgName: orgInfo.orgName
        }));
        
        console.log('Method 2 - fetchUserMetadataByUserId with includeOrgs response:', userResponse);
        console.log('Method 2 - orgIdToOrgInfo:', orgIdToOrgInfo);
        console.log('Method 2 - Extracted organizations:', organizations);
      } catch (error) {
        console.log('Method 2 failed:', error);
      }
    }
    
    console.log('Final organizations array:', organizations);
    
    // Always check database for user's owned organization
    if (userOwnedOrg && !organizations.some(org => org.orgId === userOwnedOrg)) {
      console.log('Adding user-owned organization from database:', userOwnedOrg);
      try {
        const orgDetails = await client.fetchOrg(userOwnedOrg);
        organizations.push({
          orgId: userOwnedOrg,
          roleInOrg: 'Owner'
        });
      } catch (error) {
        console.log('Error fetching user-owned org details:', error);
        // Add it anyway with basic info
        organizations.push({
          orgId: userOwnedOrg,
          roleInOrg: 'Owner'
        });
      }
    }
    
    console.log('Organizations after database check:', organizations);
    
    // Remove duplicates based on orgId
    const uniqueOrganizations = organizations.filter((org, index, self) => 
      index === self.findIndex(o => o.orgId === org.orgId)
    );
    
    console.log('Unique organizations after deduplication:', uniqueOrganizations);
    
    // If we still have very few organizations, try to find organizations where user might be a member
    if (uniqueOrganizations.length <= 1) {
      console.log('Trying to find additional organizations where user might be a member...');
      try {
        // Method 3: Try to get all organizations and check if user is a member
        console.log('Attempting to find organizations where user is a member...');
        
        // This is a more comprehensive approach - we'll try to find organizations
        // by checking if the user is a member of any organizations
        // Note: This might be limited by PropelAuth API capabilities
        
        // For now, let's add some debugging to see what we're getting
        console.log('Current unique organizations count:', uniqueOrganizations.length);
        console.log('User owned org from database:', userOwnedOrg);
        
        // If we have a user-owned org but it's not in the list, add it
        if (userOwnedOrg && !uniqueOrganizations.some(org => org.orgId === userOwnedOrg)) {
          console.log('Adding user-owned organization that was missed:', userOwnedOrg);
          uniqueOrganizations.push({
            orgId: userOwnedOrg,
            roleInOrg: 'Owner'
          });
        }
        
        // Try to find organizations by searching for the user in all organizations
        // This is a more comprehensive approach
        try {
          console.log('Attempting to find all organizations where user is a member...');
          
          // We'll try to get organizations by checking if the user is a member
          // This might require iterating through organizations or using a different API method
          
          // For debugging, let's log what we have so far
          console.log('Current organizations found:', uniqueOrganizations.map(org => ({
            orgId: org.orgId,
            role: org.roleInOrg
          })));
          
          // If we still have very few organizations, let's try a different approach
          if (uniqueOrganizations.length <= 1) {
            console.log('Still have few organizations, trying alternative approach...');
            
            // Try to get organizations by checking the user's metadata more thoroughly
            try {
              const userMetadata = await client.fetchUserMetadataByUserId(user.authId, true);
              console.log('Full user metadata:', userMetadata);
              
              // Check if there are organizations in orgIdToOrgInfo field
              const orgIdToOrgInfo = (userMetadata as any)?.orgIdToOrgInfo || {};
              const orgsFromMetadata = Object.values(orgIdToOrgInfo).map((orgInfo: any) => ({
                orgId: orgInfo.orgId,
                roleInOrg: orgInfo.userAssignedRole,
                orgName: orgInfo.orgName
              }));
              console.log('Organizations from orgIdToOrgInfo:', orgsFromMetadata);
              
              if (orgsFromMetadata.length > 0) {
                // Add any organizations we missed
                orgsFromMetadata.forEach((org: any) => {
                  if (!uniqueOrganizations.some(existingOrg => existingOrg.orgId === org.orgId)) {
                    console.log('Adding missed organization:', org);
                    uniqueOrganizations.push(org);
                  }
                });
              }
            } catch (metadataError) {
              console.log('Error fetching user metadata:', metadataError);
            }
          }
        } catch (error) {
          console.log('Error in comprehensive organization search:', error);
        }
        
      } catch (error) {
        console.log('Error finding additional organizations:', error);
      }
    }
    
    // Transform organizations to include additional info
    const formattedOrgs = await Promise.all(
      uniqueOrganizations.map(async (org: any) => {
        try {
          // Get organization details from PropelAuth
          const orgDetails = await client.fetchOrg(org.orgId);
          
          // Enrich with MongoDB organization data (including slug)
          let mongoOrgData = null
          try {
            mongoOrgData = await Organization.findOne({ organizationId: org.orgId })
              .select('slug profilePicture bannerImage about location industry companySize foundedYear')
              .lean()
          } catch (mongoError) {
            console.log(`Could not fetch MongoDB data for org ${org.orgId}:`, mongoError)
          }
          
          return {
            orgId: org.orgId,
            name: orgDetails?.name || org.orgId,
            role: org.roleInOrg,
            status: (orgDetails as any)?.status || 'active',
            createdAt: (orgDetails as any)?.createdAt || new Date().toISOString(),
            isOwner: org.roleInOrg === 'Owner',
            isAdmin: org.roleInOrg === 'Admin' || org.roleInOrg === 'Owner',
            // MongoDB fields
            slug: mongoOrgData?.slug,
            profilePicture: mongoOrgData?.profilePicture,
            bannerImage: mongoOrgData?.bannerImage,
            about: mongoOrgData?.about,
            location: mongoOrgData?.location,
            industry: mongoOrgData?.industry,
            companySize: mongoOrgData?.companySize,
            foundedYear: mongoOrgData?.foundedYear
          };
        } catch (error) {
          console.error(`Error fetching details for org ${org.orgId}:`, error);
          return {
            orgId: org.orgId,
            name: org.orgId, // Fallback to orgId if name fetch fails
            role: org.roleInOrg,
            status: 'active',
            createdAt: new Date().toISOString(),
            isOwner: org.roleInOrg === 'Owner',
            isAdmin: org.roleInOrg === 'Admin' || org.roleInOrg === 'Owner'
          };
        }
      })
    );
    
    // Add user's own organization if they have one in professionalDetails (if not already added)
    if (userOwnedOrg && !formattedOrgs.some((org: any) => org.orgId === userOwnedOrg)) {
      try {
        const orgDetails = await client.fetchOrg(userOwnedOrg);
        
        // Get MongoDB data for user's owned org
        let mongoOrgData = null
        try {
          mongoOrgData = await Organization.findOne({ organizationId: userOwnedOrg })
            .select('slug profilePicture bannerImage about location industry companySize foundedYear')
            .lean()
        } catch (mongoError) {
          console.log(`Could not fetch MongoDB data for user's org ${userOwnedOrg}:`, mongoError)
        }
        
        formattedOrgs.unshift({
          orgId: userOwnedOrg,
          name: user.professionalDetails?.organizationName || orgDetails?.name || userOwnedOrg,
          role: 'Owner',
          status: 'active',
          createdAt: (orgDetails as any)?.createdAt || new Date().toISOString(),
          isOwner: true,
          isAdmin: true,
          // MongoDB fields
          slug: mongoOrgData?.slug,
          profilePicture: mongoOrgData?.profilePicture,
          bannerImage: mongoOrgData?.bannerImage,
          about: mongoOrgData?.about,
          location: mongoOrgData?.location,
          industry: mongoOrgData?.industry,
          companySize: mongoOrgData?.companySize,
          foundedYear: mongoOrgData?.foundedYear
        });
      } catch (error) {
        console.error(`Error fetching user's owned org ${userOwnedOrg}:`, error);
        
        // Try to get MongoDB data even if PropelAuth fails
        let mongoOrgData = null
        try {
          mongoOrgData = await Organization.findOne({ organizationId: userOwnedOrg })
            .select('slug profilePicture bannerImage about location industry companySize foundedYear')
            .lean()
        } catch (mongoError) {
          console.log(`Could not fetch MongoDB data for user's org ${userOwnedOrg}:`, mongoError)
        }
        
        // Add it anyway with basic info
        formattedOrgs.unshift({
          orgId: userOwnedOrg,
          name: user.professionalDetails?.organizationName || userOwnedOrg,
          role: 'Owner',
          status: 'active',
          createdAt: new Date().toISOString(),
          isOwner: true,
          isAdmin: true,
          // MongoDB fields
          slug: mongoOrgData?.slug,
          profilePicture: mongoOrgData?.profilePicture,
          bannerImage: mongoOrgData?.bannerImage,
          about: mongoOrgData?.about,
          location: mongoOrgData?.location,
          industry: mongoOrgData?.industry,
          companySize: mongoOrgData?.companySize,
          foundedYear: mongoOrgData?.foundedYear
        });
      }
    }
    
    return NextResponse.json({
      success: true,
      organizations: formattedOrgs
    });
    
  } catch (error: any) {
    console.error('Error fetching user organizations:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to fetch user organizations',
        details: error.message 
      },
      { status: 500 }
    );
  }
}
