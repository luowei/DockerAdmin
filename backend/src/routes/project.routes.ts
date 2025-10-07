import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import { authenticate } from '../middleware/auth.middleware';
import prisma from '../config/database';

const router = Router();

router.use(authenticate);

// List projects
router.get('/', asyncHandler(async (req: any, res) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const skip = (page - 1) * limit;

  const [projects, total] = await Promise.all([
    prisma.project.findMany({
      skip,
      take: limit,
      include: {
        containers: true,
        user: {
          select: {
            username: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.project.count(),
  ]);

  res.json({
    success: true,
    data: projects,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
}));

// Get project by ID
router.get('/:id', asyncHandler(async (req, res) => {
  const project = await prisma.project.findUnique({
    where: { id: parseInt(req.params.id) },
    include: {
      containers: true,
      configFiles: true,
    },
  });

  if (!project) {
    return res.status(404).json({
      success: false,
      message: 'Project not found',
    });
  }

  res.json({
    success: true,
    data: project,
  });
}));

// Create project
router.post('/', asyncHandler(async (req: any, res) => {
  const { name, description, path, tags, environment } = req.body;

  const slug = name.toLowerCase().replace(/\s+/g, '-');

  const project = await prisma.project.create({
    data: {
      name,
      slug,
      description,
      path,
      tags,
      environment,
      createdBy: req.user.userId,
    },
  });

  res.status(201).json({
    success: true,
    data: project,
  });
}));

// Update project
router.put('/:id', asyncHandler(async (req, res) => {
  const { name, description, path, tags, environment, status } = req.body;

  const project = await prisma.project.update({
    where: { id: parseInt(req.params.id) },
    data: {
      name,
      description,
      path,
      tags,
      environment,
      status,
    },
  });

  res.json({
    success: true,
    data: project,
  });
}));

// Delete project
router.delete('/:id', asyncHandler(async (req, res) => {
  await prisma.project.delete({
    where: { id: parseInt(req.params.id) },
  });

  res.json({
    success: true,
    message: 'Project deleted successfully',
  });
}));

export default router;
