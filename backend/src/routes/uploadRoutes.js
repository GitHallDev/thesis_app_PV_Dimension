// src/routes/uploadRoutes.js

import express from "express";
import upload from "../utils/multerConfig.js";
const router = express.Router();
import { authenticate } from "../middlewares/authMiddleware.js";
import { uploadProjectProfile } from "../controllers/projectController.js";

router.post(
  "/project_profile",
  authenticate,
  upload.single("file"),
  uploadProjectProfile
);
export default router;
