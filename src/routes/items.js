import { Router } from 'express';
import * as itemService from '../services/itemService.js';

const router = Router();

// CREATE - POST /items
router.post('/', async (req, res) => {
  try {
    const { name, description, ...rest } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }
    const item = await itemService.createItem({ name, description, ...rest });
    res.status(201).json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create item' });
  }
});

// READ ALL - GET /items
router.get('/', async (req, res) => {
  try {
    const items = await itemService.listItems();
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to list items' });
  }
});

// READ ONE - GET /items/:id
router.get('/:id', async (req, res) => {
  try {
    const item = await itemService.getItemById(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }
    res.json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to get item' });
  }
});

// UPDATE - PUT /items/:id
router.put('/:id', async (req, res) => {
  try {
    const updated = await itemService.updateItem(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: 'Item not found' });
    }
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update item' });
  }
});

// DELETE - DELETE /items/:id
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await itemService.deleteItem(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Item not found' });
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete item' });
  }
});

export default router;
