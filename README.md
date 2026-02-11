# AWS CRUD API

A REST API with full CRUD operations built with **Express.js**, **AWS SDK** (DynamoDB, S3), **AWS Lambda**, and **IAM**.

## Prerequisites

- Node.js 18+
- AWS account (or LocalStack for local development)

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create DynamoDB table

**Option A – AWS Console**

Create a table named `items` with:

- Partition key: `id` (String)
- Billing mode: On-demand (PAY_PER_REQUEST)

**Option B – AWS CLI**

```bash
aws dynamodb create-table \
  --table-name items \
  --attribute-definitions AttributeName=id,AttributeType=S \
  --key-schema AttributeName=id,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST
```

**Option C – Script**

```bash
node scripts/create-table.js
```

### 3. Configure AWS credentials

Use one of:

- Environment variables: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`
- AWS credentials file (`~/.aws/credentials`)
- IAM role (e.g. on EC2/ECS/Lambda)

Copy `.env.example` to `.env` and adjust if needed.

### 4. Run the server (local)

```bash
npm start
# or with auto-reload:
npm run dev
```

## Deploy to AWS Lambda

The API runs as an Express app inside **Lambda** behind **API Gateway HTTP API**. The DynamoDB table is created automatically.

### 1. Install dependencies

```bash
npm install
```

### 2. Deploy

```bash
npm run deploy
# or for a specific stage:
npm run deploy:dev
```

After deployment, you'll get a URL like:
```
https://xxxxxxxx.execute-api.us-east-1.amazonaws.com
```

Use it for all CRUD endpoints: `https://<your-url>/items`, `/health`, etc.

### 3. Local Lambda invocation

Test the Lambda handler locally (requires AWS credentials and the DynamoDB table):

```bash
npm run invoke:local
```

## API Endpoints

### Items (DynamoDB)
| Method | Endpoint       | Description      |
|--------|----------------|------------------|
| POST   | /items         | Create item      |
| GET    | /items         | List all items   |
| GET    | /items/:id     | Get one item     |
| PUT    | /items/:id     | Update item      |
| DELETE | /items/:id     | Delete item      |

### Files (S3 – presigned URLs)
| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| POST   | /files/upload-url           | Get presigned upload URL |
| GET    | /files/:key/download-url    | Get presigned download URL |
| DELETE | /files/:key                 | Delete file from S3      |

## Example requests

**Create item**
```bash
curl -X POST http://localhost:3000/items \
  -H "Content-Type: application/json" \
  -d '{"name": "My Item", "description": "Optional description"}'
```

**List items**
```bash
curl http://localhost:3000/items
```

**Get item**
```bash
curl http://localhost:3000/items/<id>
```

**Update item**
```bash
curl -X PUT http://localhost:3000/items/<id> \
  -H "Content-Type: application/json" \
  -d '{"name": "Updated Name", "description": "New description"}'
```

**Delete item**
```bash
curl -X DELETE http://localhost:3000/items/<id>
```

**Get upload URL (S3)** – then `PUT` the file to the returned URL:
```bash
curl -X POST http://localhost:3000/files/upload-url \
  -H "Content-Type: application/json" \
  -d '{"filename": "photo.jpg", "contentType": "image/jpeg"}'
# Response: { "uploadUrl": "https://...", "key": "1234-photo.jpg" }
# Then: curl -X PUT -T photo.jpg "<uploadUrl>"
```

**Get download URL (S3)**
```bash
curl http://localhost:3000/files/<key>/download-url
```

## AWS Services & IAM

| Service | Purpose |
|---------|---------|
| **DynamoDB** | Items storage |
| **S3** | File storage (presigned URLs) |
| **Lambda** | API runtime |
| **API Gateway** | HTTP API |
| **IAM** | Role `aws-crud-api-{stage}-role` with least-privilege permissions for DynamoDB and S3 |

On deploy, Serverless creates the Lambda execution role and attaches inline policies for DynamoDB and S3 access.

## Local development with DynamoDB Local

1. Run DynamoDB Local (e.g. via Docker):

   ```bash
   docker run -p 8000:8000 amazon/dynamodb-local
   ```

2. Set environment variables:

   ```
   AWS_ENDPOINT=http://localhost:8000
   AWS_REGION=us-east-1
   DYNAMODB_TABLE=items
   ```

3. Create the table: `node scripts/create-table.js`
4. Start the API: `npm run dev`

## Project structure

| Path | Description |
|------|-------------|
| `src/app.js` | Express app (shared by server and Lambda) |
| `src/index.js` | Local server entry |
| `src/lambda.js` | Lambda handler (wraps Express with serverless-express) |
| `src/routes/items.js` | CRUD routes |
| `src/services/itemService.js` | DynamoDB operations |
| `src/services/fileService.js` | S3 operations (presigned URLs) |
| `src/routes/files.js` | File upload/download routes |
| `serverless.yml` | Lambda, API Gateway, DynamoDB, S3, IAM |
