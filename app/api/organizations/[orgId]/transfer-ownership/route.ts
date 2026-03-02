import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import Organization from '../../../../../models/Organization'
import mongoose from 'mongoose'

export const dynamic = 'force-dynamic'

// POST /api/organizations/[orgId]/transfer-ownership
// Body: { newOwnerId: string, currentOwnerId: string }
export async function POST(
    request: NextRequest,
    context: { params: Promise<{ orgId: string }> }
) {
    try {
        const { orgId } = await context.params
        const { newOwnerId, currentOwnerId } = await request.json()

        if (!orgId || !newOwnerId || !currentOwnerId) {
            return NextResponse.json(
                { error: 'Organization ID, new owner ID, and current owner ID are required' },
                { status: 400 }
            )
        }

        await connectDB()

        // Find the organization
        const org = await Organization.findById(orgId)
        if (!org) {
            return NextResponse.json({ error: 'Organization not found' }, { status: 404 })
        }

        // Verify the requester is the current owner
        if (org.ownerId.toString() !== currentOwnerId) {
            return NextResponse.json(
                { error: 'Only the current owner can transfer ownership' },
                { status: 403 }
            )
        }

        // Prevent transferring to the same person
        if (newOwnerId === currentOwnerId) {
            return NextResponse.json(
                { error: 'New owner must be a different user' },
                { status: 400 }
            )
        }

        // Transfer: set new ownerId, add old owner to admins array (so they retain admin access)
        const newOwnerObjectId = new mongoose.Types.ObjectId(newOwnerId)
        const oldOwnerObjectId = new mongoose.Types.ObjectId(currentOwnerId)

        const existingAdmins = (org.admins || []).map((id: any) => id.toString())
        const updatedAdmins = existingAdmins.includes(currentOwnerId)
            ? existingAdmins.map((id: string) => new mongoose.Types.ObjectId(id))
            : [...existingAdmins.map((id: string) => new mongoose.Types.ObjectId(id)), oldOwnerObjectId]

        // Remove new owner from admins if they were there (they're now the owner)
        const finalAdmins = updatedAdmins.filter((id: mongoose.Types.ObjectId) => id.toString() !== newOwnerId)

        await Organization.findByIdAndUpdate(orgId, {
            ownerId: newOwnerObjectId,
            admins: finalAdmins
        })

        return NextResponse.json({
            success: true,
            message: `Ownership transferred successfully. You have been added as an admin.`
        })
    } catch (error) {
        console.error('Error transferring ownership:', error)
        return NextResponse.json({ error: 'Failed to transfer ownership' }, { status: 500 })
    }
}
