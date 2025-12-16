#!/bin/bash
# LocalStack initialization script - creates S3 buckets and SQS queues

echo "Initializing LocalStack resources..."

# Create S3 buckets
awslocal s3 mb s3://sitealike-screenshots-local
awslocal s3 mb s3://sitealike-frontend-local

# Configure CORS for screenshots bucket
awslocal s3api put-bucket-cors --bucket sitealike-screenshots-local --cors-configuration '{
  "CORSRules": [
    {
      "AllowedHeaders": ["*"],
      "AllowedMethods": ["GET", "PUT", "POST"],
      "AllowedOrigins": ["http://localhost:5173", "http://localhost:3001"],
      "ExposeHeaders": ["ETag"]
    }
  ]
}'

# Create SQS queue for screenshot processing
awslocal sqs create-queue --queue-name screenshot-queue

echo "LocalStack initialization complete!"
echo "S3 Buckets:"
awslocal s3 ls
echo "SQS Queues:"
awslocal sqs list-queues
