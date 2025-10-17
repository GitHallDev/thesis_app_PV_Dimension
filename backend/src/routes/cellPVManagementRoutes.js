// src/routes/cellPVManagementRoutes.js

import express from "express";
const router = express.Router();
import { authenticate } from "../middlewares/authMiddleware.js";
import {
  getCellPvById,
  updateCellPv,
  deleteCellPv,
  createCellPv,
  getAllCellPvByOwner,
} from "../controllers/cellPvManagementController.js";

// récupérer un module PV par id
router.get("/get/:id", authenticate, getCellPvById);
// mettre à jour un module PV
router.put("/update/:id", authenticate, updateCellPv);
// supprimer un module PV
router.delete("/delete/:id", authenticate, deleteCellPv);
// récupérer tous les modules PV en fonction de l'id de l'utilisateur
router.get("/getAllByOwner", authenticate, getAllCellPvByOwner);

// créer un module PV
router.post("/create", authenticate, createCellPv);

export default router;
