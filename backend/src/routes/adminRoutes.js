import express from "express";
const router = express.Router();
import { authenticate } from "../middlewares/authMiddleware.js";
import { getAllUsers, changeUserStatus } from "../controllers/adminController.js";
router.use(authenticate);

// Route pour récupérer tous les utilisateurs
router.get("/users", getAllUsers);

// Route pour changer le statut d'un utilisateur
router.put("/users/:id/status", changeUserStatus);

export default router;

