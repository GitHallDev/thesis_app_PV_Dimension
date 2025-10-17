// src/routes/pvGisRoutes.js

import express from "express";
const router = express.Router();
import { serialcalc, pvCalc } from "../controllers/pvGisController.js";
import { authenticate } from "../middlewares/authMiddleware.js";

// Route to get PVGIS data
router.get("/seriescalc", authenticate, serialcalc);

router.get("/pvCalc", authenticate, pvCalc);
export default router;
// This code defines a route for fetching PVGIS data using the Express framework.
