import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { S3Client } from '@aws-sdk/client-s3';

const awsConfig = {
  region: process.env.AWS_REGION || 'us-east-1',
  ...(process.env.AWS_ENDPOINT && {
    endpoint: process.env.AWS_ENDPOINT, // For LocalStack
  }),
};

const dynamoClient = new DynamoDBClient(awsConfig);
export const docClient = DynamoDBDocumentClient.from(dynamoClient);

export const s3Client = new S3Client({
  ...awsConfig,
  ...(process.env.S3_ENDPOINT && { endpoint: process.env.S3_ENDPOINT }),
});

// Table name - set via environment variable
export const TABLE_NAME = process.env.DYNAMODB_TABLE || 'items';

// S3 bucket - set via environment variable
export const S3_BUCKET = process.env.S3_BUCKET || 'aws-crud-api-files';
