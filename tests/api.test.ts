/**
 * API Integration Tests
 * Tests the backend API endpoints
 */

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3001';

interface TestResult {
  name: string;
  passed: boolean;
  message: string;
  duration: number;
}

async function makeRequest(
  method: string,
  path: string,
  body?: object,
  token?: string
): Promise<{ status: number; data: unknown }> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => null);
  return { status: response.status, data };
}

// Health Check
async function testHealthCheck(): Promise<TestResult> {
  const start = Date.now();
  try {
    const { status } = await makeRequest('GET', '/health');
    return {
      name: 'Health Check',
      passed: status === 200,
      message: status === 200 ? 'API is healthy' : `Unexpected status: ${status}`,
      duration: Date.now() - start,
    };
  } catch (error) {
    return {
      name: 'Health Check',
      passed: false,
      message: `Request failed: ${(error as Error).message}`,
      duration: Date.now() - start,
    };
  }
}

// Tags API Tests
async function testGetTags(): Promise<TestResult> {
  const start = Date.now();
  try {
    const { status, data } = await makeRequest('GET', '/tags');
    const responseData = data as { data?: unknown[]; meta?: object };
    
    if (status !== 200) {
      return {
        name: 'GET /tags',
        passed: false,
        message: `Unexpected status: ${status}`,
        duration: Date.now() - start,
      };
    }

    const hasData = Array.isArray(responseData?.data);
    const hasMeta = typeof responseData?.meta === 'object';
    
    return {
      name: 'GET /tags',
      passed: hasData && hasMeta,
      message: hasData && hasMeta 
        ? `Retrieved ${responseData.data?.length} tags` 
        : 'Invalid response structure',
      duration: Date.now() - start,
    };
  } catch (error) {
    return {
      name: 'GET /tags',
      passed: false,
      message: `Request failed: ${(error as Error).message}`,
      duration: Date.now() - start,
    };
  }
}

async function testSearchTags(): Promise<TestResult> {
  const start = Date.now();
  try {
    const { status, data } = await makeRequest('GET', '/tags/search?q=react');
    const responseData = data as { data?: unknown[] };
    
    return {
      name: 'GET /tags/search',
      passed: status === 200 && Array.isArray(responseData?.data),
      message: status === 200 
        ? `Found ${responseData.data?.length || 0} matching tags` 
        : `Unexpected status: ${status}`,
      duration: Date.now() - start,
    };
  } catch (error) {
    return {
      name: 'GET /tags/search',
      passed: false,
      message: `Request failed: ${(error as Error).message}`,
      duration: Date.now() - start,
    };
  }
}

// Sites API Tests
async function testGetSites(): Promise<TestResult> {
  const start = Date.now();
  try {
    const { status, data } = await makeRequest('GET', '/sites');
    const responseData = data as { data?: unknown[]; meta?: object };
    
    if (status !== 200) {
      return {
        name: 'GET /sites',
        passed: false,
        message: `Unexpected status: ${status}`,
        duration: Date.now() - start,
      };
    }

    const hasData = Array.isArray(responseData?.data);
    const hasMeta = typeof responseData?.meta === 'object';
    
    return {
      name: 'GET /sites',
      passed: hasData && hasMeta,
      message: hasData && hasMeta 
        ? `Retrieved ${responseData.data?.length} sites` 
        : 'Invalid response structure',
      duration: Date.now() - start,
    };
  } catch (error) {
    return {
      name: 'GET /sites',
      passed: false,
      message: `Request failed: ${(error as Error).message}`,
      duration: Date.now() - start,
    };
  }
}

async function testSearchSites(): Promise<TestResult> {
  const start = Date.now();
  try {
    const { status, data } = await makeRequest('GET', '/search?q=developer_tools');
    const responseData = data as { data?: unknown[]; meta?: object };
    
    return {
      name: 'GET /search',
      passed: status === 200 && Array.isArray(responseData?.data),
      message: status === 200 
        ? `Found ${responseData.data?.length || 0} matching sites` 
        : `Unexpected status: ${status}`,
      duration: Date.now() - start,
    };
  } catch (error) {
    return {
      name: 'GET /search',
      passed: false,
      message: `Request failed: ${(error as Error).message}`,
      duration: Date.now() - start,
    };
  }
}

async function testGetSiteById(): Promise<TestResult> {
  const start = Date.now();
  try {
    // First get a site ID
    const { status: listStatus, data: listData } = await makeRequest('GET', '/sites?limit=1');
    const listResponse = listData as { data?: Array<{ id: string }> };
    
    if (listStatus !== 200 || !listResponse?.data?.[0]) {
      return {
        name: 'GET /sites/:id',
        passed: false,
        message: 'Could not get a site ID for testing',
        duration: Date.now() - start,
      };
    }

    const siteId = listResponse.data[0].id;
    const { status, data } = await makeRequest('GET', `/sites/${siteId}`);
    const responseData = data as { data?: { id: string; name: string } };
    
    return {
      name: 'GET /sites/:id',
      passed: status === 200 && responseData?.data?.id === siteId,
      message: status === 200 
        ? `Retrieved site: ${responseData.data?.name}` 
        : `Unexpected status: ${status}`,
      duration: Date.now() - start,
    };
  } catch (error) {
    return {
      name: 'GET /sites/:id',
      passed: false,
      message: `Request failed: ${(error as Error).message}`,
      duration: Date.now() - start,
    };
  }
}

// Auth Tests (without actual auth)
async function testUnauthorizedAccess(): Promise<TestResult> {
  const start = Date.now();
  try {
    const { status } = await makeRequest('GET', '/users/profile');
    
    return {
      name: 'Unauthorized Access',
      passed: status === 401,
      message: status === 401 
        ? 'Correctly rejected unauthorized request' 
        : `Expected 401, got ${status}`,
      duration: Date.now() - start,
    };
  } catch (error) {
    return {
      name: 'Unauthorized Access',
      passed: false,
      message: `Request failed: ${(error as Error).message}`,
      duration: Date.now() - start,
    };
  }
}

async function testAdminAccessDenied(): Promise<TestResult> {
  const start = Date.now();
  try {
    const { status } = await makeRequest('GET', '/admin/stats');
    
    // Should be either 401 (no token) or 403 (not admin)
    return {
      name: 'Admin Access Denied',
      passed: status === 401 || status === 403,
      message: status === 401 || status === 403
        ? 'Correctly denied admin access' 
        : `Expected 401/403, got ${status}`,
      duration: Date.now() - start,
    };
  } catch (error) {
    return {
      name: 'Admin Access Denied',
      passed: false,
      message: `Request failed: ${(error as Error).message}`,
      duration: Date.now() - start,
    };
  }
}

// Run all tests
async function runTests(): Promise<void> {
  console.log('🧪 SiteAlike API Integration Tests\n');
  console.log(`API URL: ${API_BASE_URL}\n`);
  console.log('='.repeat(60) + '\n');

  const tests = [
    testHealthCheck,
    testGetTags,
    testSearchTags,
    testGetSites,
    testSearchSites,
    testGetSiteById,
    testUnauthorizedAccess,
    testAdminAccessDenied,
  ];

  const results: TestResult[] = [];
  
  for (const test of tests) {
    const result = await test();
    results.push(result);
    
    const status = result.passed ? '✅ PASS' : '❌ FAIL';
    console.log(`${status} | ${result.name}`);
    console.log(`       ${result.message}`);
    console.log(`       Duration: ${result.duration}ms\n`);
  }

  console.log('='.repeat(60));
  const passed = results.filter(r => r.passed).length;
  const failed = results.filter(r => !r.passed).length;
  
  console.log(`\n📊 Results: ${passed} passed, ${failed} failed\n`);
  
  if (failed > 0) {
    console.log('❌ Some tests failed!\n');
    process.exit(1);
  } else {
    console.log('✅ All tests passed!\n');
    process.exit(0);
  }
}

runTests().catch((error) => {
  console.error('Test runner failed:', error);
  process.exit(1);
});
