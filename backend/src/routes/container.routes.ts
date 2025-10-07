import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import { authenticate } from '../middleware/auth.middleware';
import dockerService from '../services/docker.service';

const router = Router();

// All routes require authentication
router.use(authenticate);

// List all containers
router.get('/', asyncHandler(async (req, res) => {
  const all = req.query.all === 'true';
  const containers = await dockerService.listContainers(all);

  res.json({
    success: true,
    data: containers,
  });
}));

// Get container details
router.get('/:id', asyncHandler(async (req, res) => {
  const container = await dockerService.inspectContainer(req.params.id);

  res.json({
    success: true,
    data: container,
  });
}));

// Start container
router.post('/:id/start', asyncHandler(async (req, res) => {
  await dockerService.startContainer(req.params.id);

  res.json({
    success: true,
    message: 'Container started successfully',
  });
}));

// Stop container
router.post('/:id/stop', asyncHandler(async (req, res) => {
  await dockerService.stopContainer(req.params.id);

  res.json({
    success: true,
    message: 'Container stopped successfully',
  });
}));

// Restart container
router.post('/:id/restart', asyncHandler(async (req, res) => {
  await dockerService.restartContainer(req.params.id);

  res.json({
    success: true,
    message: 'Container restarted successfully',
  });
}));

// Pause container
router.post('/:id/pause', asyncHandler(async (req, res) => {
  await dockerService.pauseContainer(req.params.id);

  res.json({
    success: true,
    message: 'Container paused successfully',
  });
}));

// Unpause container
router.post('/:id/unpause', asyncHandler(async (req, res) => {
  await dockerService.unpauseContainer(req.params.id);

  res.json({
    success: true,
    message: 'Container unpaused successfully',
  });
}));

// Remove container
router.delete('/:id', asyncHandler(async (req, res) => {
  const force = req.query.force === 'true';
  await dockerService.removeContainer(req.params.id, force);

  res.json({
    success: true,
    message: 'Container removed successfully',
  });
}));

// Get container logs
router.get('/:id/logs', asyncHandler(async (req, res) => {
  const tail = parseInt(req.query.tail as string) || 100;
  const logs = await dockerService.getContainerLogs(req.params.id, tail);

  logs.pipe(res);
}));

// Get container stats
router.get('/:id/stats', asyncHandler(async (req, res) => {
  const stats = await dockerService.getContainerStats(req.params.id);

  res.json({
    success: true,
    data: stats,
  });
}));

export default router;
