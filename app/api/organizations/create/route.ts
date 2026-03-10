import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../lib/mongodb'
import User from '../../../../models/User'
import Organization from '../../../../models/Organization'
// Removed duplicate service import - using direct PropelAuth calls

// POST /api/organizations/create - Create PropelAuth organization for approved professional
export async function POST(request: NextRequest) {
  try {
    await connectDB()
    
    const body = await request.json()
    const { userId, organizationName, userEmail } = body
    
    if (!userId || !organizationName || !userEmail) {
      return NextResponse.json(
        { error: 'User ID, organization name, and user email are required' },
        { status: 400 }
      )
    }
    
    // Find the user
    const user = await User.findOne({ _id: userId }).select('name email professionalDetails authId')
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }
    
    if (!user.authId) {
      return NextResponse.json(
        { error: 'User missing PropelAuth ID (authId)' },
        { status: 400 }
      )
    }
    
    // Allow organization creation for users with approved professional verification
    // Check both the user's professional status and the verification status
    const isApprovedProfessional = user.isProfessional || user.professionalDetails?.status === 'approved'
    
    if (!isApprovedProfessional) {
      return NextResponse.json(
        { error: 'User must be an approved professional to create an organization' },
        { status: 403 }
      )
    }
    
    // Create organization using PropelAuth API
    const propelauthApiKey = process.env.NEXT_PUBLIC_PROPELAUTH_API_KEY
    const propelauthUrl = process.env.NEXT_PUBLIC_PROPELAUTH_AUTH_URL
    
    console.log('PropelAuth configuration:', {
      hasApiKey: !!propelauthApiKey,
      hasAuthUrl: !!propelauthUrl,
      authUrl: propelauthUrl
    })
    
    if (!propelauthApiKey || !propelauthUrl) {
      console.error('PropelAuth configuration missing:', {
        apiKey: !!propelauthApiKey,
        authUrl: !!propelauthUrl
      })
      return NextResponse.json(
        { error: 'PropelAuth configuration missing. Please check environment variables.' },
        { status: 500 }
      )
    }
    
    // Extract the base URL from the auth URL
    const baseUrl = propelauthUrl.replace('/auth', '')
    console.log('PropelAuth base URL:', baseUrl)
    
    try {
      console.log('Creating PropelAuth organization:', organizationName)
      
      // Create organization using PropelAuth SDK (the correct way)
      const { initBaseAuth } = await import('@propelauth/node');
      
      const client = initBaseAuth({
        authUrl: propelauthUrl,
        apiKey: propelauthApiKey,
      });
      
      const orgData = await client.createOrg({
        name: organizationName
      });

      console.log('PropelAuth organization created:', orgData)
      
      // Get the correct orgId from the response
      const orgId = orgData.orgId;
      
      if (!orgId) {
        throw new Error('Organization ID not found in response');
      }

      // Add user to the organization
      try {
        await client.addUserToOrg({
          userId: user.authId,
          orgId: orgId,
          role: 'Owner'
        });
        console.log('User added to organization successfully');
      } catch (addUserError) {
        console.warn('Failed to add user to organization, but organization was created:', addUserError);
      }
      
      // Generate slug from organization name
      let baseSlug = organizationName
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')

      let slug = baseSlug
      let counter = 1
      while (await Organization.findOne({ slug })) {
        slug = `${baseSlug}-${counter}`
        counter++
      }

      // Create Organization document in database
      const organization = await Organization.create({
        organizationId: orgId,
        name: organizationName,
        slug,
        website: user.professionalDetails?.companyWebsite,
        email: user.professionalDetails?.companyEmail,
        status: 'active',
        ownerId: userId
      });
      
      console.log('Organization document created in database:', organization);
      
      // Update user with organization ID reference only (no organizationName or organizationStatus)
      console.log('Updating user record with organization ID reference:', {
        userId,
        orgId
      });
      
      // Get current user and update only organizationId in professionalDetails
      const currentUser = await User.findById(userId);
      const currentProfessionalDetails = currentUser?.professionalDetails || {};
      const updatedProfessionalDetails = {
        ...currentProfessionalDetails,
        organizationId: orgId // Only store the reference ID
      };
      
      // Update user with organization ID reference
      await User.findOneAndUpdate(
        { _id: userId },
        {
          $set: {
            'professionalDetails.organizationId': orgId
          }
        },
        { new: true, runValidators: false }
      );
      
      console.log('User updated with organization ID reference:', orgId)
      
      return NextResponse.json({
        success: true,
        message: 'Organization created successfully',
        data: {
          organizationId: orgId,
          organizationName: organizationName,
          organizationStatus: 'active'
        },
        organization: {
          id: orgId,
          name: orgData.name,
          status: 'active',
          _id: organization._id
        }
      })
      
    } catch (propelError) {
      console.error('Error creating PropelAuth organization:', propelError)
      return NextResponse.json(
        { error: 'Failed to create organization' },
        { status: 500 }
      )
    }
    
  } catch (error) {
    console.error('Error creating organization:', error)
    return NextResponse.json(
      { error: 'Failed to create organization' },
      { status: 500 }
    )
  }
}
