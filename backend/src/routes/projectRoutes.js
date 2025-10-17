// src/routes/projectRoutes.js
import express from "express";
const router = express.Router();
import { authenticate } from "../middlewares/authMiddleware.js";
import {
  getProjectById,
  updateProject,
  deleteProject,
  createProject,
  getAllProjectByOwner,
  uploadProjectProfile,
  updateProjectStatus,
} from "../controllers/projectController.js";

// récupérer un projet par id
router.get("/get/:id", authenticate, getProjectById);
// mettre à jour un projet
router.put("/update/:id", authenticate, updateProject);
// supprimer un projet
router.delete("/delete/:id", authenticate, deleteProject);
// récupérer tous les projets en fonction de l'id de l'utilisateur
router.get("/getAllByOwner", authenticate, getAllProjectByOwner);

// créer un projet
router.post("/create", authenticate, createProject);
router.post("/uploads",authenticate,uploadProjectProfile)
// mettre à jour le status d'un projet
router.put("/updateStatus/:id", authenticate, updateProjectStatus);
export default router;
