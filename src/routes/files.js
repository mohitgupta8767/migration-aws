import { Router } from 'express';
import * as fileService from '../services/fileService.js';

const router = Router();

/**
 * Get presigned upload URL
 * POST /files/upload-url
 * Body: { filename: string, contentType?: string }
 */
router.post('/upload-url', async (req, res) => {
  try {
    const { filename, contentType } = req.body;
    if (!filename) {
      return res.status(400).json({ error: 'filename is required' });
    }
    const key = `${Date.now()}-${filename.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const { uploadUrl, key: finalKey } = await fileService.getUploadUrl(key, contentType || 'application/octet-stream');
    res.json({ uploadUrl, key: finalKey });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate upload URL' });
  }
});

/**
 * Get presigned download URL
 * GET /files/:key/download-url
 */
router.get('/:key/download-url', async (req, res) => {
  try {
    const key = decodeURIComponent(req.params.key);
    const { downloadUrl } = await fileService.getDownloadUrl(key);
    res.json({ downloadUrl, key });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate download URL' });
  }
});

/**
 * Delete a file from S3
 * DELETE /files/:key
 */
router.delete('/:key', async (req, res) => {
  try {
    const key = decodeURIComponent(req.params.key);
    await fileService.deleteFile(key);
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete file' });
  }
});

export default router;
