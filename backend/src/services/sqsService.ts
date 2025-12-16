import { SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs';

const isLocal = process.env.NODE_ENV === 'local';

const sqsClient = new SQSClient({
  region: process.env.AWS_REGION || 'us-east-1',
  ...(isLocal && {
    endpoint: process.env.LOCALSTACK_ENDPOINT || 'http://localhost:4566',
    credentials: {
      accessKeyId: 'test',
      secretAccessKey: 'test',
    },
  }),
});

export const sqsService = {
  // Send a screenshot capture request
  async queueScreenshot(siteId: string, url: string): Promise<void> {
    const queueUrl = process.env.SQS_QUEUE_SCREENSHOTS;
    
    if (!queueUrl) {
      console.warn('SQS queue URL not configured, skipping screenshot queue');
      return;
    }

    await sqsClient.send(new SendMessageCommand({
      QueueUrl: queueUrl,
      MessageBody: JSON.stringify({
        siteId,
        url,
        timestamp: new Date().toISOString(),
      }),
    }));
  },
};
