import express from "express";
const router = express.Router();

import { generatePdfFromHtml } from "../generatePDF/dimension_result.js";
import { authenticate } from "../middlewares/authMiddleware.js";

router.use(authenticate);

router.post("/generatePDF/:projectId", generatePdfFromHtml);

export default router;
