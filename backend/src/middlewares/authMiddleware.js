import jwt from "jsonwebtoken";
import User from "../models/user.js";
import "dotenv/config";

// require("dotenv").config();

 export const authenticate = async (req, res, next) => {
  const token = req.cookies.access_token; // récupérer le token depuis le cookie

  if (!token) {
    return res.status(401).json({ error: "Token manquant (cookie)" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id);

    if (!user) return res.status(401).json({ error: "Utilisateur non trouvé" });

    req.user = user;
    
    // vérification du statut de l'utilisateur
    if (!user.statut) {
      return res.status(403).json({
        success: false,
        message: "Votre compte est désactivé. Veuillez contacter l'administrateur.",
      });
    }

    next();

  } catch (error) {
    return res.status(401).json({ error: "Token invalide" });
  }
};



