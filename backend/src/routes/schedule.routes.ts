import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import { authenticate } from '../middleware/auth.middleware';
import prisma from '../config/database';

const router = Router();

router.use(authenticate);

// List schedules
router.get('/', asyncHandler(async (req, res) => {
  const schedules = await prisma.schedule.findMany({
    include: {
      user: {
        select: {
          username: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json({
    success: true,
    data: schedules,
  });
}));

// Create schedule
router.post('/', asyncHandler(async (req: any, res) => {
  const { name, description, cronExpression, taskType, targetType, targetId, command } = req.body;

  const schedule = await prisma.schedule.create({
    data: {
      name,
      description,
      cronExpression,
      taskType,
      targetType,
      targetId,
      command,
      createdBy: req.user.userId,
    },
  });

  res.status(201).json({
    success: true,
    data: schedule,
  });
}));

// Update schedule
router.put('/:id', asyncHandler(async (req, res) => {
  const { name, description, cronExpression, taskType, targetType, targetId, command, enabled } = req.body;

  const schedule = await prisma.schedule.update({
    where: { id: parseInt(req.params.id) },
    data: {
      name,
      description,
      cronExpression,
      taskType,
      targetType,
      targetId,
      command,
      enabled,
    },
  });

  res.json({
    success: true,
    data: schedule,
  });
}));

// Delete schedule
router.delete('/:id', asyncHandler(async (req, res) => {
  await prisma.schedule.delete({
    where: { id: parseInt(req.params.id) },
  });

  res.json({
    success: true,
    message: 'Schedule deleted successfully',
  });
}));

// Get schedule execution history
router.get('/:id/history', asyncHandler(async (req, res) => {
  const executions = await prisma.scheduleExecution.findMany({
    where: { scheduleId: parseInt(req.params.id) },
    orderBy: { startedAt: 'desc' },
    take: 50,
  });

  res.json({
    success: true,
    data: executions,
  });
}));

export default router;
