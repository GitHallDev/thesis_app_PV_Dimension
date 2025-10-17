// src/routes/regulateurManagementRoutes.js

import express from "express";
const router = express.Router();
import { authenticate } from "../middlewares/authMiddleware.js";
import {
  getRegulateurById,
  updateRegulateur,
  deleteRegulateur,
  createRegulateur,
  getAllRegulateurByOwner,
} from "../controllers/regulateurManagementController.js";

// récupérer un regulateur par id
router.get("/get/:id", authenticate, getRegulateurById);
// mettre à jour un regulateur
router.put("/update/:id", authenticate, updateRegulateur);
// supprimer un regulateur
router.delete("/delete/:id", authenticate, deleteRegulateur);
// récupérer tous les regulateurs en fonction de l'id de l'utilisateur
router.get("/getAllByOwner", authenticate, getAllRegulateurByOwner);

// créer un regulateur
router.post("/create", authenticate, createRegulateur);

export default router;