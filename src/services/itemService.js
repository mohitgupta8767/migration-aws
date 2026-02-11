import {
  PutCommand,
  GetCommand,
  ScanCommand,
  DeleteCommand,
} from '@aws-sdk/lib-dynamodb';
import { docClient, TABLE_NAME } from '../config/aws.js';

// Generate a simple ID (crypto.randomUUID in Node 19+)
const generateId = () => crypto.randomUUID?.() || `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;

/**
 * Create a new item
 */
export async function createItem(item) {
  const id = generateId();
  const newItem = {
    id,
    ...item,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  await docClient.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: newItem,
    })
  );

  return newItem;
}

/**
 * Get a single item by ID
 */
export async function getItemById(id) {
  const result = await docClient.send(
    new GetCommand({
      TableName: TABLE_NAME,
      Key: { id },
    })
  );

  return result.Item || null;
}

/**
 * List all items
 */
export async function listItems() {
  const result = await docClient.send(
    new ScanCommand({
      TableName: TABLE_NAME,
    })
  );

  return result.Items || [];
}

/**
 * Update an item
 */
export async function updateItem(id, updates) {
  const existing = await getItemById(id);
  if (!existing) return null;

  const updatedItem = {
    ...existing,
    ...updates,
    id,
    updatedAt: new Date().toISOString(),
  };

  await docClient.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: updatedItem,
    })
  );

  return updatedItem;
}

/**
 * Delete an item
 */
export async function deleteItem(id) {
  const existing = await getItemById(id);
  if (!existing) return false;

  await docClient.send(
    new DeleteCommand({
      TableName: TABLE_NAME,
      Key: { id },
    })
  );

  return true;
}
