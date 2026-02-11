import { DynamoDBClient, CreateTableCommand } from '@aws-sdk/client-dynamodb';

const client = new DynamoDBClient({
  region: process.env.AWS_REGION || 'us-east-1',
  ...(process.env.AWS_ENDPOINT && { endpoint: process.env.AWS_ENDPOINT }),
});

const TABLE_NAME = process.env.DYNAMODB_TABLE || 'items';

async function createTable() {
  try {
    await client.send(
      new CreateTableCommand({
        TableName: TABLE_NAME,
        AttributeDefinitions: [
          { AttributeName: 'id', AttributeType: 'S' },
        ],
        KeySchema: [
          { AttributeName: 'id', KeyType: 'HASH' },
        ],
        BillingMode: 'PAY_PER_REQUEST',
      })
    );
    console.log(`Table "${TABLE_NAME}" created successfully`);
  } catch (err) {
    if (err.name === 'ResourceInUseException') {
      console.log(`Table "${TABLE_NAME}" already exists`);
    } else {
      throw err;
    }
  }
}

createTable();
