export interface AdminStatus {
  isAdmin: boolean
  permissions?: string[]
  email?: string
}

export async function checkAdminStatus(email: string): Promise<AdminStatus> {
  try {
    const response = await fetch('/api/admin/check', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    })

    if (!response.ok) {
      throw new Error('Failed to check admin status')
    }

    const data = await response.json()
    return data
  } catch (error) {
    console.error('Error checking admin status:', error)
    return { isAdmin: false }
  }
}
