import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import { authenticate } from '../middleware/auth.middleware';
import dockerService from '../services/docker.service';

const router = Router();

router.use(authenticate);

// System overview
router.get('/overview', asyncHandler(async (req, res) => {
  const [info, containers] = await Promise.all([
    dockerService.getDockerInfo(),
    dockerService.listContainers(true),
  ]);

  const running = containers.filter(c => c.State === 'running').length;
  const stopped = containers.filter(c => c.State === 'exited').length;
  const paused = containers.filter(c => c.State === 'paused').length;

  res.json({
    success: true,
    data: {
      system: {
        cpus: info.NCPU,
        memory: info.MemTotal,
        dockerVersion: info.ServerVersion,
      },
      containers: {
        total: containers.length,
        running,
        stopped,
        paused,
      },
      images: info.Images,
    },
  });
}));

// Get all container stats
router.get('/containers', asyncHandler(async (req, res) => {
  const containers = await dockerService.listContainers();

  const stats = await Promise.all(
    containers.map(async (container) => {
      try {
        const stat = await dockerService.getContainerStats(container.Id);
        return {
          id: container.Id,
          name: container.Names[0],
          stats: stat,
        };
      } catch (error) {
        return null;
      }
    })
  );

  res.json({
    success: true,
    data: stats.filter(s => s !== null),
  });
}));

// Get specific container stats
router.get('/containers/:id', asyncHandler(async (req, res) => {
  const stats = await dockerService.getContainerStats(req.params.id);

  res.json({
    success: true,
    data: stats,
  });
}));

export default router;
