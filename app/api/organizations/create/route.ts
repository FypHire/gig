import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../lib/mongodb'
import User from '../../../../models/User'
import { createOrg } from '../../../services/orgService'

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
    const user = await User.findOne({ _id: userId }).select('name email professionalDetails')
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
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
      
      // Create organization using PropelAuth service
      const orgData = await createOrg(organizationName)
      
      console.log('PropelAuth organization created:', orgData)
      
      // Update user with organization ID from PropelAuth
      await User.findByIdAndUpdate(userId, {
        $set: {
          'professionalDetails.organizationId': orgData.id,
          'professionalDetails.organizationName': organizationName,
          'professionalDetails.organizationStatus': 'active'
        }
      })
      
      console.log('User updated with PropelAuth organization ID:', orgData.id)
      
      return NextResponse.json({
        message: 'Organization created successfully in PropelAuth',
        organization: {
          id: orgData.id,
          name: orgData.name,
          domain: orgData.domain,
          status: 'active'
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
