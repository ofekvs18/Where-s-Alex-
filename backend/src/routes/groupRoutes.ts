import { Router } from 'express';
import {
  createGroup,
  getMyGroups,
  getGroupById,
  addMemberToGroup,
  removeMemberFromGroup,
  deleteGroup,
} from '../controllers/groupController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/', createGroup);
router.get('/', getMyGroups);
router.get('/:groupId', getGroupById);
router.post('/:groupId/members', addMemberToGroup);
router.delete('/:groupId/members/:userId', removeMemberFromGroup);
router.delete('/:groupId', deleteGroup);

export default router;
