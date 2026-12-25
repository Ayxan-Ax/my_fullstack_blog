import { Router } from "express";
import { prisma } from "../prisma";
import { authMiddleware, adminMiddleware } from "../middleware/auth";

const router = Router();

router.use(authMiddleware, adminMiddleware);

// GET /api/admin/users
router.get("/users", async (_req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        createdAt: true,
        _count: { select: { posts: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({ users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

// GET /api/admin/posts (includes unpublished)
router.get("/posts", async (_req, res) => {
  try {
    const posts = await prisma.post.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        author: { select: { id: true, username: true } },
      },
    });
    res.json({ posts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch posts" });
  }
});

// PATCH /api/admin/posts/:id/toggle
router.patch("/posts/:id/toggle", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Invalid post ID" });
    }
    const existing = await prisma.post.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: "Post not found" });
    }
    const post = await prisma.post.update({
      where: { id },
      data: { published: !existing.published },
      include: { author: { select: { id: true, username: true } } },
    });
    res.json({ post });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to toggle post status" });
  }
});

export default router;