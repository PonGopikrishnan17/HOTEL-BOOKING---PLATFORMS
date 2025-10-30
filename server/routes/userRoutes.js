import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { getUserData , storeRecentSearchedCities, updateUserData, makeAdmin, validateAndSetRole } from '../controllers/userController.js';

const userRouter = express.Router();

userRouter.get('/', protect, getUserData);
userRouter.post('/store-recent-search', protect, storeRecentSearchedCities);
userRouter.put('/update', protect, updateUserData);
userRouter.post('/validate-role', protect, validateAndSetRole);
userRouter.post('/make-admin', makeAdmin); // Keep for initial setup only



export default userRouter;

