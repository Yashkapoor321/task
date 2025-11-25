import express from "express";
import { createPost, fetchPosts } from "../controllers/postController.js";
import { auth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validator.js";
import { createPostSchema } from "../validation/postValidation.js";

const router = express.Router();

router.post("/posts", auth, validateBody(createPostSchema), createPost);
router.get("/posts", fetchPosts);

export default router;
