import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  HeadBucketCommand,
} from '@aws-sdk/client-s3';
import {
  SQSClient,
  SendMessageCommand,
  ReceiveMessageCommand,
  DeleteMessageCommand,
  GetQueueUrlCommand,
} from '@aws-sdk/client-sqs';
import {
  CognitoIdentityProviderClient,
  ListUserPoolsCommand,
} from '@aws-sdk/client-cognito-identity-provider';
import { Pool } from 'pg';
import { Readable } from 'stream';

// Configuration for LocalStack (local) vs AWS (production)
const isLocal = process.env.NODE_ENV !== 'production';
const awsConfig = isLocal
  ? {
      endpoint: 'http://localhost:4566',
      region: 'us-east-1',
      credentials: {
        accessKeyId: 'test',
        secretAccessKey: 'test',
      },
      forcePathStyle: true,
    }
  : {
      region: process.env.AWS_REGION || 'us-east-1',
    };

const BUCKET_NAME = process.env.S3_BUCKET || 'sitealike-screenshots-local';
const QUEUE_NAME = process.env.SQS_QUEUE || 'sitealike-screenshot-queue-local';

// Initialize clients
const s3Client = new S3Client(awsConfig);
const sqsClient = new SQSClient(awsConfig);
const cognitoClient = new CognitoIdentityProviderClient(awsConfig);

interface TestResult {
  name: string;
  passed: boolean;
  message: string;
  duration: number;
}

async function streamToBuffer(stream: Readable): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

// S3 Tests
async function testS3Connection(): Promise<TestResult> {
  const start = Date.now();
  try {
    await s3Client.send(new HeadBucketCommand({ Bucket: BUCKET_NAME }));
    return {
      name: 'S3 Bucket Connection',
      passed: true,
      message: `Successfully connected to bucket: ${BUCKET_NAME}`,
      duration: Date.now() - start,
    };
  } catch (error) {
    return {
      name: 'S3 Bucket Connection',
      passed: false,
      message: `Failed to connect to bucket: ${(error as Error).message}`,
      duration: Date.now() - start,
    };
  }
}

async function testS3Upload(): Promise<TestResult> {
  const start = Date.now();
  const testKey = `test/test-${Date.now()}.txt`;
  const testContent = 'Hello, SiteAlike!';
  
  try {
    // Upload
    await s3Client.send(new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: testKey,
      Body: testContent,
      ContentType: 'text/plain',
    }));

    // Verify by downloading
    const getResult = await s3Client.send(new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: testKey,
    }));
    
    const body = await streamToBuffer(getResult.Body as Readable);
    const downloadedContent = body.toString('utf-8');

    // Cleanup
    await s3Client.send(new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: testKey,
    }));

    if (downloadedContent === testContent) {
      return {
        name: 'S3 Upload/Download',
        passed: true,
        message: 'Successfully uploaded, verified, and deleted test file',
        duration: Date.now() - start,
      };
    } else {
      return {
        name: 'S3 Upload/Download',
        passed: false,
        message: 'Content mismatch after download',
        duration: Date.now() - start,
      };
    }
  } catch (error) {
    return {
      name: 'S3 Upload/Download',
      passed: false,
      message: `S3 operation failed: ${(error as Error).message}`,
      duration: Date.now() - start,
    };
  }
}

// SQS Tests
async function testSQSConnection(): Promise<TestResult> {
  const start = Date.now();
  try {
    const result = await sqsClient.send(new GetQueueUrlCommand({
      QueueName: QUEUE_NAME,
    }));
    return {
      name: 'SQS Queue Connection',
      passed: true,
      message: `Successfully connected to queue: ${result.QueueUrl}`,
      duration: Date.now() - start,
    };
  } catch (error) {
    return {
      name: 'SQS Queue Connection',
      passed: false,
      message: `Failed to connect to queue: ${(error as Error).message}`,
      duration: Date.now() - start,
    };
  }
}

async function testSQSMessageFlow(): Promise<TestResult> {
  const start = Date.now();
  const testMessage = { test: true, timestamp: Date.now() };
  
  try {
    // Get queue URL
    const queueResult = await sqsClient.send(new GetQueueUrlCommand({
      QueueName: QUEUE_NAME,
    }));
    const queueUrl = queueResult.QueueUrl!;

    // Send message
    await sqsClient.send(new SendMessageCommand({
      QueueUrl: queueUrl,
      MessageBody: JSON.stringify(testMessage),
    }));

    // Receive message
    const receiveResult = await sqsClient.send(new ReceiveMessageCommand({
      QueueUrl: queueUrl,
      MaxNumberOfMessages: 1,
      WaitTimeSeconds: 5,
    }));

    if (!receiveResult.Messages || receiveResult.Messages.length === 0) {
      return {
        name: 'SQS Message Flow',
        passed: false,
        message: 'No message received from queue',
        duration: Date.now() - start,
      };
    }

    const receivedMessage = JSON.parse(receiveResult.Messages[0].Body!);

    // Delete message
    await sqsClient.send(new DeleteMessageCommand({
      QueueUrl: queueUrl,
      ReceiptHandle: receiveResult.Messages[0].ReceiptHandle!,
    }));

    if (receivedMessage.test === testMessage.test) {
      return {
        name: 'SQS Message Flow',
        passed: true,
        message: 'Successfully sent, received, and deleted test message',
        duration: Date.now() - start,
      };
    } else {
      return {
        name: 'SQS Message Flow',
        passed: false,
        message: 'Message content mismatch',
        duration: Date.now() - start,
      };
    }
  } catch (error) {
    return {
      name: 'SQS Message Flow',
      passed: false,
      message: `SQS operation failed: ${(error as Error).message}`,
      duration: Date.now() - start,
    };
  }
}

// PostgreSQL Tests
async function testPostgreSQLConnection(): Promise<TestResult> {
  const start = Date.now();
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'sitealike',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
  });

  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW() as current_time');
    client.release();
    await pool.end();

    return {
      name: 'PostgreSQL Connection',
      passed: true,
      message: `Connected successfully. Server time: ${result.rows[0].current_time}`,
      duration: Date.now() - start,
    };
  } catch (error) {
    await pool.end();
    return {
      name: 'PostgreSQL Connection',
      passed: false,
      message: `Failed to connect: ${(error as Error).message}`,
      duration: Date.now() - start,
    };
  }
}

async function testPostgreSQLSchema(): Promise<TestResult> {
  const start = Date.now();
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'sitealike',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
  });

  try {
    const client = await pool.connect();
    
    // Check required tables exist
    const requiredTables = ['users', 'tags', 'sites', 'site_tags', 'saved_searches', 'user_blacklists', 'user_favorites'];
    const result = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = ANY($1)
    `, [requiredTables]);
    
    client.release();
    await pool.end();

    const existingTables = result.rows.map(r => r.table_name);
    const missingTables = requiredTables.filter(t => !existingTables.includes(t));

    if (missingTables.length === 0) {
      return {
        name: 'PostgreSQL Schema',
        passed: true,
        message: `All ${requiredTables.length} required tables exist`,
        duration: Date.now() - start,
      };
    } else {
      return {
        name: 'PostgreSQL Schema',
        passed: false,
        message: `Missing tables: ${missingTables.join(', ')}`,
        duration: Date.now() - start,
      };
    }
  } catch (error) {
    await pool.end();
    return {
      name: 'PostgreSQL Schema',
      passed: false,
      message: `Schema check failed: ${(error as Error).message}`,
      duration: Date.now() - start,
    };
  }
}

// Cognito Tests (only in production - LocalStack doesn't fully support Cognito)
async function testCognitoConnection(): Promise<TestResult> {
  const start = Date.now();
  
  if (isLocal) {
    return {
      name: 'Cognito Connection',
      passed: true,
      message: 'Skipped in local environment (using mock auth)',
      duration: Date.now() - start,
    };
  }

  try {
    const result = await cognitoClient.send(new ListUserPoolsCommand({
      MaxResults: 1,
    }));
    return {
      name: 'Cognito Connection',
      passed: true,
      message: `Connected to Cognito. Found ${result.UserPools?.length || 0} user pool(s)`,
      duration: Date.now() - start,
    };
  } catch (error) {
    return {
      name: 'Cognito Connection',
      passed: false,
      message: `Failed to connect: ${(error as Error).message}`,
      duration: Date.now() - start,
    };
  }
}

// Run all tests
async function runTests(): Promise<void> {
  console.log('🧪 SiteAlike AWS Services Integration Tests\n');
  console.log(`Environment: ${isLocal ? 'LOCAL (LocalStack)' : 'PRODUCTION (AWS)'}\n`);
  console.log('='.repeat(60) + '\n');

  const tests = [
    testS3Connection,
    testS3Upload,
    testSQSConnection,
    testSQSMessageFlow,
    testPostgreSQLConnection,
    testPostgreSQLSchema,
    testCognitoConnection,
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
