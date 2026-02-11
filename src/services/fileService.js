import { PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { s3Client, S3_BUCKET } from '../config/aws.js';

const PRESIGN_EXPIRY = 3600; // 1 hour

/**
 * Generate a presigned URL for uploading a file
 */
export async function getUploadUrl(key, contentType = 'application/octet-stream') {
  const command = new PutObjectCommand({
    Bucket: S3_BUCKET,
    Key: key,
    ContentType: contentType,
  });
  const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: PRESIGN_EXPIRY });
  return { uploadUrl, key };
}

/**
 * Generate a presigned URL for downloading a file
 */
export async function getDownloadUrl(key) {
  const command = new GetObjectCommand({
    Bucket: S3_BUCKET,
    Key: key,
  });
  const downloadUrl = await getSignedUrl(s3Client, command, { expiresIn: PRESIGN_EXPIRY });
  return { downloadUrl, key };
}

/**
 * Delete a file from S3
 */
export async function deleteFile(key) {
  await s3Client.send(
    new DeleteObjectCommand({
      Bucket: S3_BUCKET,
      Key: key,
    })
  );
  return true;
}
