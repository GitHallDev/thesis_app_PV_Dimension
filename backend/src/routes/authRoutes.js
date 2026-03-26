import express from "express";

import { register, login, logout, getMe,recoverAccount, resetPassword } from "../controllers/authController.js";

import { authenticate } from "../middlewares/authMiddleware.js";
const router = express.Router();
// router.use(authenticate)

// route d'inscription
router.post("/register", register);

// route lien de réinitialisation de mot de passe
router.post("/recover-account",recoverAccount);

// reset Password
router.post('/reset-password/:token', resetPassword);
// route de connexion
router.post("/login", login);
// route de déconnexion
router.post("/logout", logout);
// route de récupération des infos de l'utilisateur
router.get("/getMe", authenticate, getMe);

export default router;
