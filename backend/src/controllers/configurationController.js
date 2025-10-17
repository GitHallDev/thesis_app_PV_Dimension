// src/controllers/configurationController.js
import Project from "../models/project.js";
import Configuration from "../models/configuration.js";
import { sequelize } from "../config/db.js";
import ConfigPVArray from "../models/config_pv_array.js";
import ConfigBatterie from "../models/config_batterie.js";
import ConfigLoadProfile from "../models/config_load_profile.js";
import ConfigRegulator from "../models/config_regulator.js";
import ConfigInverter from "../models/config_inverter.js";

// créer une configuration
export const CreateConfiguration = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { name, description, type, system_voltage, basedOn } = req.body;

// vérifier le projet existe
    const project = await Project.findByPk(projectId);
    if (!project) {
      return res.status(404).json({ error: "Projet non trouvé" });
    }

    // vérifier si le projet est terminé
    if (project.status === "Terminé") {
      return res.status(400).json({
        error: "Impossible de créer une configuration pour un projet terminé",
      });
    }

    if (!name || name.length < 2) {
      return res.status(400).json({
        error:
          "Le champ 'nom' est obligatoire et doit contenir au moins 2 caractères.",
      });
    }

    // création de la configuration
    const config = await Configuration.create({
      project_id: projectId,
      name,
      description,
      system_voltage: system_voltage || 48, // valeur par défaut 48V
      type: type || "off-grid",
      based_on_configuration_id: basedOn || null,
    });

    return res.status(201).json(config);
  } catch (error) {
    console.error("Erreur lors de la création de la configuration:", error);
    return res.status(500).json({ error: "Erreur interne du serveur" });
  }
};

// Lister les configurations d'un projet
export const ListConfigurations = async (req, res) => {
  try {
    const { projectId } = req.params;

    const configs = await Configuration.findAll({
      where: {
        project_id: projectId,
      },
      order: [["created_at", "DESC"]],
    });

    return res.status(200).json(configs);
  } catch (error) {
    console.error("Erreur lors de la récupération des configurations:", error);
    return res
      .status(500)
      .json({ error: "Erreur interne lors de la récupération" });
  }
};

// Obtenir toutes les infos d'une condifguration y compris (ses inputs, status, etc)
export const ConfigurationDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const config = await Configuration.findByPk(id);
    if (!config) {
      return res.status(404).json({ error: "Configuration non trouvée" });
    }

    return res.status(200).json(config);
  } catch (error) {
    console.error("Erreur lors de la récupération de la configuration:", error);
    return res
      .status(500)
      .json({ error: "Erreur interne lors de la récupération" });
  }
};

// Modifier une configuration
export const updateConfiguration = async (req, res) => {
  try {
    const { id } = req.params;

    const { name, description, system_voltage, type, is_baseline } = req.body;

    const config = await Configuration.findByPk(id);
    // vérifier si la config existe
    if (!config) {
      return res.status(404).json({ error: "Configuration non trouvée" });
    }

    // vérifier si la configuration n'est pas archivée
    if (config.status === "archived") {
      return res.status(400).json({
        error: "Impossible de modifier une configuration archivée",
      });
    }

    // vérifier si la config est vérouillée
    // if (config.locked_at) {
    //   return res.status(400).json({
    //     error:
    //       "Cette configuration est verrouillée et ne peut pas être modifiée",
    //   });
    // }

    // Mise à jour des champs autorisés
    if (name) config.name = name;
    if (description) config.description = description;
    if (system_voltage) config.system_voltage = system_voltage;
    if (type) config.type = type;
    if (typeof is_baseline === "boolean") config.is_baseline = is_baseline;

    await config.save();

    return res
      .status(200)
      .json({ message: "Configuration modifiée avec succès", config });
  } catch (error) {
    console.error("Erreur lors de la modification de la configuration:", error);
    return res
      .status(500)
      .json({ error: "Erreur interne lors de la modification : ", error });
  }
};

// // Verouiller une configuration
// const lockedConfiguration = async (req, res) => {
//   try {
//     // récupération de l'id de l'utilisateur
//     const id_owner = req.user.id;

//     const { id } = req.params;

//     const config = await Configuration.findByPk(id);

//     if (!config) {
//       return res.status(400).json({ error: "Configuration introuvable" });
//     }

//     if (config.locked_at) {
//       return res
//         .status(400)
//         .json({ error: "Cette configuration est déjà verrouillée" });
//     }

//     config.locked_at = new Date();
//     config.locked_by = id_owner;

//     // Quand une configuration est vérouillé, on peut aussi passer son statut à "ready"
//     config.status = "ready";

//     await config.save();

//     return res.status(200).json(config);
//   } catch (error) {
//     console.error("Erreur lors du verrouillage:", err);
//     return res
//       .status(500)
//       .json({ error: "Erreur interne lors du verrouillage" });
//   }
// };

// Dupliquer une configuration

 export const duplicateConfiguration = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const { id } = req.params;

    const original = await Configuration.findByPk(id, { transaction });

    if (!original) {
      await transaction.rollback();
      return res.status(404).json({ error: "Configuration introuvable" });
    }

    // Nouveau nom (éviter conflit  avec index unique)
    let newName = `${original.name} - copy`;

    // vérifier si ce nom exite déjà
    const existing = await Configuration.findOne({
      where: { project_id: original.project_id, name: newName },
      transaction,
    });

    if (existing) {
      // si déjà pris,  on ajoute un timestamp
      newName = `${original.name} - copy ${Date.now()}`;
    }

    // Création de la nouvelle configuration
    const duplicated = await Configuration.create(
      {
        project_id: original.project_id,
        name: newName,
        description: original.description,
        system_voltage: original.system_voltage,
        type: original.type,
        based_on_configuration_id: original.id,
        status: "draft",
        is_baseline: false,
        version: 1,
      },
      { transaction }
    );

    // === DUPLICATION DES ÉQUIPEMENTS ASSOCIÉS ===

    // 0. profil de consommation
    const consommationProfil = await ConfigLoadProfile.findOne({
      where: { configuration_id: original.id },
      transaction,
    });

    if (consommationProfil) {
      const { id, configuration_id, createdAt, updatedAt, ...rest } =
        consommationProfil.toJSON();
      await ConfigLoadProfile.create(
        {
          ...rest,
          configuration_id: duplicated.id,
        },
        { transaction }
      );
    }

    // 1. PV Arrays
    const pvArrays = await ConfigPVArray.findAll({
      where: { configuration_id: original.id },
      transaction,
    });
    for (const arr of pvArrays) {
      const { id, configuration_id, createdAt, updatedAt, ...rest } =
        arr.toJSON();
      await ConfigPVArray.create(
        {
          ...rest,
          configuration_id: duplicated.id,
        },
        { transaction }
      );
    }

    // 2. Configuration Batterie
    const batterieConfig = await ConfigBatterie.findOne({
      where: { configuration_id: original.id },
      transaction,
    });
    if (batterieConfig) {
      const { id, configuration_id, createdAt, updatedAt, ...rest } =
        batterieConfig.toJSON();
      await ConfigBatterie.create(
        {
          ...rest,
          configuration_id: duplicated.id,
        },
        { transaction }
      );
    }

    // 3. Onduleur
    const onduleurConfig = await ConfigInverter.findOne({
      where: { configuration_id: original.id },
      transaction,
    });
    if (onduleurConfig) {
      const { id, configuration_id, createdAt, updatedAt, ...rest } =
        onduleurConfig.toJSON();
      await ConfigInverter.create(
        {
          ...rest,
          configuration_id: duplicated.id,
        },
        { transaction }
      );
    }

    // 4. Régulateur
    const regulateurConfig = await ConfigRegulator.findOne({
      where: { configuration_id: original.id },
      transaction,
    });
    if (regulateurConfig) {
      const { id, configuration_id, createdAt, updatedAt, ...rest } =
        regulateurConfig.toJSON();
      await ConfigRegulator.create(
        {
          ...rest,
          configuration_id: duplicated.id,
        },
        { transaction }
      );
    }

    await transaction.commit();
    return res.status(201).json(duplicated);
  } catch (error) {
    await transaction.rollback();
    console.error("Erreur lors de la duplication:", error);
    return res
      .status(500)
      .json({ error: "Erreur interne lors de la duplication" });
  }
};

// Archiver/Supprimer une configuration
export const archiveConfiguration = async (req, res) => {
  try {
    const { id } = req.params;

    const config = await Configuration.findByPk(id);

    if (!config) {
      return res.status(404).json({ error: "Configuration introuvable" });
    }

    if (config.status === "archived") {
      return res.status(400).json({ error: "Configuration déjà archivée" });
    }

    config.status = "archived";
    await config.save();

    return res
      .status(200)
      .json({ message: "configuration archivée avec succès" });
  } catch (error) {
    console.error("Erreur lors de l’archivage:", error);
    return res
      .status(500)
      .json({ error: "Erreur interne lors de l’archivage" });
  }
};
// module.exports = {
//   CreateConfiguration,
//   ListConfigurations,
//   ConfigurationDetails,
//   updateConfiguration,
//   // lockedConfiguration,
//   duplicateConfiguration,
//   archiveConfiguration,
// };
