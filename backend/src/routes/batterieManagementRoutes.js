import express from "express";
const router = express.Router();
import { authenticate } from "../middlewares/authMiddleware.js";
import {
  createBattery,
  getAllBatteriesByOwner,
  getBatteryById,
  updateBattery,
  deleteBattery,
} from "../controllers/batterieManagementController.js";

// Créer une batterie
router.post("/create", authenticate, createBattery);

// Récupérer toutes les batteries d'un utilisateur
router.get("/getAllByOwner", authenticate, getAllBatteriesByOwner);

// Récupérer une batterie par id
router.get("/get/:id", authenticate, getBatteryById);

// Mettre à jour une batterie
router.put("/update/:id", authenticate, updateBattery);

// Supprimer une batterie
router.delete("/delete/:id", authenticate, deleteBattery);

export default router;
