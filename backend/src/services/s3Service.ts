import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const isLocal = process.env.NODE_ENV === 'local';

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  ...(isLocal && {
    endpoint: process.env.LOCALSTACK_ENDPOINT || 'http://localhost:4566',
    forcePathStyle: true,
    credentials: {
      accessKeyId: 'test',
      secretAccessKey: 'test',
    },
  }),
});

const BUCKET = process.env.S3_BUCKET_SCREENSHOTS || 'sitealike-screenshots-local';

export const s3Service = {
  // Upload a file to S3
  async upload(key: string, body: Buffer, contentType: string): Promise<string> {
    await s3Client.send(new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: 'public, max-age=31536000',
    }));
    
    return key;
  },

  // Get a signed URL for uploading
  async getUploadUrl(key: string, contentType: string, expiresIn = 3600): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      ContentType: contentType,
    });
    
    return getSignedUrl(s3Client, command, { expiresIn });
  },

  // Get a signed URL for downloading
  async getDownloadUrl(key: string, expiresIn = 3600): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: BUCKET,
      Key: key,
    });
    
    return getSignedUrl(s3Client, command, { expiresIn });
  },

  // Delete a file
  async delete(key: string): Promise<void> {
    await s3Client.send(new DeleteObjectCommand({
      Bucket: BUCKET,
      Key: key,
    }));
  },

  // Get CloudFront URL for a key
  getPublicUrl(key: string): string {
    if (isLocal) {
      return `${process.env.LOCALSTACK_ENDPOINT}/${BUCKET}/${key}`;
    }
    return `https://${process.env.CLOUDFRONT_URL}/${key}`;
  },
};
