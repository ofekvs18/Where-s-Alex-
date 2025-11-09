import { Router } from 'express';
import {
  updateLocation,
  updateRadius,
  getGroupLocations,
  getUserLocation,
} from '../controllers/locationController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/update', updateLocation);
router.post('/radius', updateRadius);
router.get('/group/:groupId', getGroupLocations);
router.get('/user/:userId', getUserLocation);

export default router;
