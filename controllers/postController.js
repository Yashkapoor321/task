import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import Post from "../models/Post.js";
import { logger } from "../utils/logger.js";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

export const createPost = async (req, res, next) => {
  try {
    const { userId, postName, description, uploadTime, tags } = req.body;

    if (!req.user || req.user.id !== userId) {
      logger.warn(`Unauthorized userId for createPost: token=${req.user?.id} bodyUser=${userId}`);
      return res.status(403).json({ message: "Unauthorized user" });
    }

    let imageUrl = null;
    let originalName = null;

    if (req.files && req.files.image) {
      const image = req.files.image; 
      originalName = image.name;
      const uniqueId = crypto.randomBytes(8).toString("hex");
      const safeName = originalName.replace(/\s+/g, "_");
      const uniqueFileName = `${uniqueId}-${safeName}`;
      await fs.mkdir(UPLOAD_DIR, { recursive: true });
      const filePath = path.join(UPLOAD_DIR, uniqueFileName);

      // image.data is a Buffer when using express-fileupload
      await fs.writeFile(filePath, image.data);

      imageUrl = `/uploads/${uniqueFileName}`;
    }

    const post = await Post.create({
      userId,
      postName,
      description,
      uploadTime: uploadTime ? new Date(uploadTime) : undefined,
      tags: Array.isArray(tags) ? tags : (tags ? tags.split(",").map(t => t.trim()) : []),
      imageUrl,
      originalName
    });

    logger.info(`Post created by ${userId} - ${post._id}`);
    res.status(201).json({ post });
  } catch (err) {
    next(err);
  }
};

export const fetchPosts = async (req, res, next) => {
  try {
    const { searchText, startDate, endDate, tags, page = 1, limit = 10 } = req.query;

    const query = {};

    if (searchText) {
      query.$or = [
        { postName: { $regex: searchText, $options: "i" } },
        { description: { $regex: searchText, $options: "i" } }
      ];
    }

    if (startDate || endDate) {
      query.uploadTime = {};
      if (startDate) query.uploadTime.$gte = new Date(startDate);
      if (endDate) query.uploadTime.$lte = new Date(endDate);
    }

    if (tags) {
      const tagsArr = Array.isArray(tags) ? tags : tags.split(",").map(t => t.trim());
      query.tags = { $in: tagsArr };
    }

    const pageNum = Math.max(parseInt(page, 10), 1);
    const lim = Math.max(Math.min(parseInt(limit, 10) || 10, 100), 1);
    const skip = (pageNum - 1) * lim;

    const [total, posts] = await Promise.all([
      Post.countDocuments(query),
      Post.find(query).sort({ uploadTime: -1 }).skip(skip).limit(lim)
    ]);

    logger.info(`Fetched posts - q=${JSON.stringify(req.query)} count=${posts.length}`);

    const host = `${req.protocol}://${req.get("host")}`;
    const data = posts.map(p => ({
      ...p.toObject(),
      imageUrl: p.imageUrl ? `${host}${p.imageUrl}` : null
    }));

    res.json({
      total,
      page: pageNum,
      limit: lim,
      data
    });
  } catch (err) {
    next(err);
  }
};
