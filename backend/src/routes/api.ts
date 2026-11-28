import { Router } from 'express';
import {
  getProjects,
  getTechnologies,
  getStats,
  getUniverse,
  postContact,
  contactSchema,
} from '../controllers/portfolioController.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.get('/projects', getProjects);
router.get('/technologies', getTechnologies);
router.get('/stats', getStats);
router.get('/universe', getUniverse);
router.post('/contact', validateRequest(contactSchema), postContact);

export default router;
