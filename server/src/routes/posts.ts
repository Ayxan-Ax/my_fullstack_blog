import { Router } from "express";
import fs from "fs";
import path from "path";
import { prisma } from "../prisma";
import { authMiddleware, AuthRequest } from "../middleware/auth";
import { upload } from "../middleware/upload";

const router = Router();

function deleteImageFile(imageUrl: string | null) {
  if (!imageUrl) return;
  const filename = path.basename(imageUrl);
  const filePath = path.join(process.cwd(), "uploads", filename);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}


router.get("/", async (_req, res) => {
  try {
    const posts = await prisma.post.findMany({
      where: { published: true },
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


router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Invalid post ID" });
    }

    const post = await prisma.post.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, username: true } },
      },
    });

    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }
    res.json({ post });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch post" });
  }
});


router.post("/", authMiddleware, upload.single("image"), async (req: AuthRequest, res) => {
  try {
    const { title, content, published } = req.body;

    if (!title || String(title).trim().length < 3) {
      return res.status(400).json({ error: "Title must be at least 3 characters" });
    }
    if (!content || String(content).trim().length < 10) {
      return res.status(400).json({ error: "Content must be at least 10 characters" });
    }

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
    const isPublished = published === undefined ? true : published === "true" || published === true;

    const post = await prisma.post.create({
      data: {
        title: String(title).trim(),
        content: String(content).trim(),
        imageUrl,
        published: isPublished,
        authorId: req.user!.userId,
      },
      include: {
        author: { select: { id: true, username: true } },
      },
    });

    res.status(201).json({ post });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create post" });
  }
});


router.put("/:id", authMiddleware, upload.single("image"), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Invalid post ID" });
    }

    const existing = await prisma.post.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: "Post not found" });
    }

    if (existing.authorId !== req.user!.userId && req.user!.role !== "admin") {
      return res.status(403).json({ error: "Not authorized to edit this post" });
    }

    const { title, content, published } = req.body;
    const data: Record<string, unknown> = {};

    if (title !== undefined) {
      if (String(title).trim().length < 3) {
        return res.status(400).json({ error: "Title must be at least 3 characters" });
      }
      data.title = String(title).trim();
    }
    if (content !== undefined) {
      if (String(content).trim().length < 10) {
        return res.status(400).json({ error: "Content must be at least 10 characters" });
      }
      data.content = String(content).trim();
    }
    if (published !== undefined) {
      data.published = published === "true" || published === true;
    }
    if (req.file) {
      deleteImageFile(existing.imageUrl);
      data.imageUrl = `/uploads/${req.file.filename}`;
    }

    const post = await prisma.post.update({
      where: { id },
      data,
      include: {
        author: { select: { id: true, username: true } },
      },
    });

    res.json({ post });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update post" });
  }
});

router.delete("/:id", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Invalid post ID" });
    }

    const existing = await prisma.post.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: "Post not found" });
    }

    if (existing.authorId !== req.user!.userId && req.user!.role !== "admin") {
      return res.status(403).json({ error: "Not authorized to delete this post" });
    }

    deleteImageFile(existing.imageUrl);
    await prisma.post.delete({ where: { id } });

    res.json({ message: "Post deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete post" });
  }
});

export default router;