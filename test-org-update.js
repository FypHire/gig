// Test script to manually update user with organization details
// Run this with: node test-org-update.js

const fetch = require('node-fetch');

async function updateUserWithOrg() {
  try {
    // Replace these values with your actual data
    const userId = '68fb67a3b34d66d033ec8dc1'; // Your MongoDB user ID
    const organizationId = 'YOUR_PROPELAUTH_ORG_ID'; // Get this from PropelAuth dashboard
    const organizationName = 'XpecFYP'; // Your organization name
    
    console.log('Updating user with organization details...');
    console.log('User ID:', userId);
    console.log('Organization ID:', organizationId);
    console.log('Organization Name:', organizationName);
    
    const response = await fetch('http://localhost:3000/api/debug/update-user-org', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId,
        organizationId,
        organizationName
      })
    });
    
    const result = await response.json();
    
    if (response.ok) {
      console.log('✅ Success! User updated with organization details:');
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log('❌ Error:', result.error);
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

updateUserWithOrg();
