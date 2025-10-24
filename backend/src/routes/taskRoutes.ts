// 
// 
import { Router } from 'express';
import * as taskController from '../controllers/taskController.js';
import { auth } from '../middleware/auth.js';

export const router = Router();

// 
router.post('/', auth, taskController.createTask);
// 
router.get('/', auth, taskController.listTasks);
// 
router.put('/:id', auth, taskController.updateTask);
// 
router.delete('/:id', auth, taskController.deleteTask);
