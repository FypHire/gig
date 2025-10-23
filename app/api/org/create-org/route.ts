import { NextRequest } from 'next/server';
import { createOrg } from '../../../controllers/orgController';

const handleApiError = (error: any, context: string) => {
  console.error(`${context} Error:`, error);
  return {
    error: error.message || 'Internal server error',
    status: 500
  };
};

export async function POST(request: NextRequest) {
  try {
    console.log('=== ORG CREATE API ROUTE ===');
    return await createOrg(request);
  } catch (error) {
    console.error('API Route Error:', error);
    const errorResponse = handleApiError(error, 'Organization Create API');
    return {
      error: errorResponse.error,
      status: errorResponse.status
    };
  }
}
