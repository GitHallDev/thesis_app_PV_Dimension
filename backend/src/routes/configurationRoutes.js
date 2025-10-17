// src/routes/configurationRoutes.js

import express from "express";
const router = express.Router();
import {
  CreateConfiguration,
  ListConfigurations,
  ConfigurationDetails,
  updateConfiguration,
  // lockedConfiguration,
  duplicateConfiguration,
  archiveConfiguration,
} from "../controllers/configurationController.js";

import { authenticate } from "../middlewares/authMiddleware.js";

// CRUD de base de configurations

// Création d'une configuration
router.post(
  "/projects/:projectId/configurations",
  authenticate,
  CreateConfiguration
);

// lister les configurations
router.get(
  "/projects/:projectId/configurations",
  authenticate,
  ListConfigurations
);

// Détail d'une configuration (inclure les dernièrs resultats)
router.get("/configurations/:id", authenticate, ConfigurationDetails);

// modifier une configuration métadonnées/inputs(si non vérouillée)
router.patch("/configurations/:id", authenticate, updateConfiguration);

// verouiller une configuration
// router.post("/configurations/:id/lock", authenticate, lockedConfiguration);

// cloner une configuration
router.post(
  "/configurations/:id/duplicate",
  authenticate,
  duplicateConfiguration
);

// archiver/supprimer une configuration
router.delete("/configurations/:id", authenticate, archiveConfiguration);

// générer un rapport
router.post("/configurations/runs/:runId/report", authenticate);

export default router;
