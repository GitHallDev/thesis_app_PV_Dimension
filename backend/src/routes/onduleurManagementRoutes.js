// src/routes/onduleurManagementRoutes.js

import express from "express";
const router = express.Router();
import { authenticate } from "../middlewares/authMiddleware.js";
import {
  getOnduleurById,
  updateOnduleur,
  deleteOnduleur,
  createOnduleur,
  getAllOnduleurByOwner,
} from "../controllers/onduleurManagementController.js";

// récupérer un onduleur par id
router.get("/get/:id", authenticate, getOnduleurById);
// mettre à jour un onduleur
router.put("/update/:id", authenticate, updateOnduleur);
// supprimer un onduleur
router.delete("/delete/:id", authenticate, deleteOnduleur);
// récupérer tous les onduleurs en fonction de l'id de l'utilisateur
router.get("/getAllByOwner", authenticate, getAllOnduleurByOwner);

// créer un onduleur
router.post("/create", authenticate, createOnduleur);

export default router;