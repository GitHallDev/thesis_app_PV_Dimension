import { Op } from "sequelize";
import BatteryComposant from "../models/battery_composant.js";
import "dotenv/config";
// require("dotenv").config();

// Créer une batterie
export const createBattery = async (req, res) => {
  try {
    const id_owner = req.user.id;
    const {
      capacity,
      tension,
      dod,
      fabricant,
      model,
      technologie,
      energie,
      rendement,
      life_duration,
      poids,
      longueur,
      largeur,
      hauteur,
      prix,
    } = req.body;

    // Vérification des champs obligatoires
    if (
      !capacity ||
      !tension ||
      !dod ||
      !fabricant ||
      !model ||
      !energie ||
      !rendement
    ) {
      return res.status(400).json({
        message: "Assurez-vous de remplir tous les champs obligatoires",
      });
    }

    const battery = await BatteryComposant.create({
      capacity,
      tension,
      dod,
      fabricant,
      model,
      technologie,
      energie,
      rendement,
      life_duration,
      poids,
      longueur,
      largeur,
      hauteur,
      prix,
      id_owner,
    });

    res.status(200).json({
      success: true,
      message: "Batterie créée avec succès",
      data: battery,
    });
  } catch (error) {
    console.error("Erreur lors de la création de la batterie :", error);
    res.status(500).json({
      message: "Une erreur est survenue, réessayez plus tard.",
      error: error.message,
    });
  }
};

// Récupérer toutes les batteries d'un utilisateur
export const getAllBatteriesByOwner = async (req, res) => {
  const id_owner = req.user.id;
  try {
    const batteries = await BatteryComposant.findAll({
      where: {
        [Op.or]: [{ id_owner }, { is_public: true }],
      },
    });
    res.status(200).json({
      success: true,
      message: "Batteries récupérées avec succès",
      data: batteries,
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des batteries :", error);
    res.status(500).json({
      success: false,
      message: "Une erreur est survenue, réessayez plus tard.",
      error: error.message,
    });
  }
};

// Récupérer une batterie par id
export const getBatteryById = async (req, res) => {
  try {
    const { id } = req.params;
    const battery = await BatteryComposant.findByPk(id);
    if (!battery) {
      return res.status(404).json({
        success: false,
        message: "Batterie non trouvée",
      });
    }
    if (battery.id_owner !== req.user.id && !battery.is_public) {
      return res.status(403).json({
        success: false,
        message: "Vous n'avez pas l'autorisation d'accéder à cette batterie",
      });
    }
    res.status(200).json({
      success: true,
      message: "Batterie récupérée avec succès",
      data: battery,
    });
  } catch (error) {
    console.error("Erreur lors de la récupération de la batterie :", error);
    res.status(500).json({
      success: false,
      message: "Une erreur est survenue, réessayez plus tard.",
      error: error.message,
    });
  }
};

// Mettre à jour une batterie
export const updateBattery = async (req, res) => {
  try {
    const { id } = req.params;
    const battery = await BatteryComposant.findByPk(id);
    if (!battery) {
      return res.status(404).json({
        success: false,
        message: "Batterie non trouvée",
      });
    }
    if (battery.id_owner !== req.user.id) {
      return res.status(403).json({
        success: false,
        message:
          "Vous n'avez pas l'autorisation de mettre à jour cette batterie",
      });
    }

    const { capacity, tension, dod, fabricant, model, energie, rendement } =
      req.body;

    if (
      !capacity ||
      !tension ||
      !dod ||
      !fabricant ||
      !model ||
      !energie ||
      !rendement
    ) {
      return res.status(400).json({
        message: "Assurez-vous de remplir tous les champs obligatoires",
      });
    }

    const updatedBattery = await battery.update({
      id,
      id_owner: req.user.id,
      ...req.body,
    });
    res.status(200).json({
      success: true,
      message: "Batterie mise à jour avec succès",
      data: updatedBattery,
    });
  } catch (error) {
    console.error("Erreur lors de la mise à jour de la batterie :", error);
    res.status(500).json({
      success: false,
      message: "Une erreur est survenue, réessayez plus tard.",
      error: error.message,
    });
  }
};

// Supprimer une batterie
export const deleteBattery = async (req, res) => {
  try {
    const { id } = req.params;
    const battery = await BatteryComposant.findByPk(id);
    if (!battery) {
      return res.status(404).json({
        success: false,
        message: "Batterie non trouvée",
      });
    }
    if (battery.id_owner !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Vous n'avez pas l'autorisation de supprimer cette batterie",
      });
    }
    await battery.destroy();
    res.status(200).json({
      success: true,
      message: "Batterie supprimée avec succès",
    });
  } catch (error) {
    console.error("Erreur lors de la suppression de la batterie :", error);
    res.status(500).json({
      success: false,
      message: "Une erreur est survenue, réessayez plus tard.",
      error: error.message,
    });
  }
};

// module.exports = {
//   createBattery,
//   getAllBatteriesByOwner,
//   getBatteryById,
//   updateBattery,
//   deleteBattery,
// };
