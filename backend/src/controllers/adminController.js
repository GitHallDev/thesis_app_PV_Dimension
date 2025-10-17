import { Op } from "sequelize";
import User from "../models/user.js";

// récupération de tous les utilisateurs sauf l'utilisateur admin
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      where: {
        [Op.not]: [{ type: "admin" }],
      },
    });
    res.status(200).json({
      success: true,
      message: "Utilisateurs récupérés avec succès",
      data: users.map((user) => ({ ...user.toJSON(), password: undefined })),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des utilisateurs",
      error: error.message,
    });
  }
};

// changement de statut d'un utilisateur
export const changeUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur non trouvé",
      });
    }
    // vérification de l'appartenance de l'utilisateur
    if (user.type === "admin") {
      return res.status(403).json({
        success: false,
        message: "Vous ne pouvez pas changer le statut d'un utilisateur admin",
      });
    }

    user.statut = !user.statut;
    await user.save();
    res.status(200).json({
      success: true,
      message: `Utilisateur ${
        user.statut ? "activé" : "désactivé"
      } avec succès`,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la modification du statut de l'utilisateur",
      error: error.message,
    });
  }
};

// module.exports = { getAllUsers, changeUserStatus };
