import express from 'express';
import { submitContactForm } from '../controllers/contactController.js';

const router = express.Router();

// Handle preflight OPTIONS request for CORS
router.options('/submit', (req, res) => {
  res.status(200).end();
});

router.post('/submit', submitContactForm);

export default router;
