import express from "express";
import { authenticate } from "../middlewares/authMiddleware.js";

import {
  // consomationProfile,
  getConsommationProfileByConfiguration,
  // updateConsommationProfile,
  // deleteConsommationProfile,
  saveConsommationProfile,
  getPvFields,
  designAllocationPv,
  getPvArrayByConfiguration,
  savePvArray,
  designAllocationBattery,
  getBatterieByConfiguration,
  saveBatterie,
  getRegulatorConfiguration,
  designAllocationRegulator,
  saveRegulatorConfiguration,
  designAllocationInverter,
  getInverterConfig,
  saveInverterConfig,
} from "../controllers/dimensionningController.js";

const router = express.Router();

// Récupérer le profile de consommation d'une configuration
router.get(
  "/:configId/load_profil_dimension",
  authenticate,
  getConsommationProfileByConfiguration
);
// sauvegarder le profile de consommation d'une confiduration
router.post("/:configId/save_profil_consommation", saveConsommationProfile);

// Créer un profil (consommation)
// router.post(
//   "/:configId/load_profil_dimension",
//   authenticate,
//   consomationProfile
// );

// modifier le profile de consommation d'une configuration
// router.patch(
//   "/:configId/load_profil_dimension",
//   authenticate,
//   updateConsommationProfile
// );

// supprimer le profile de consommation d'une configuaration
// router.delete(
//   "/:configId/load_profil_dimension",
//   authenticate,
//   deleteConsommationProfile
// );

// get pvfields
router.post("/:configId/pvfields", authenticate, getPvFields);

// designer ces champs pv
router.post(
  "/:configId/design_allocation_pv",
  authenticate,
  designAllocationPv
);

// récupérer les champs pv d'une configuration
router.get("/:configId/pv_arrays", authenticate, getPvArrayByConfiguration);

// sauvegarder ces champs pv
router.post("/:configId/pv_arrays", authenticate, savePvArray);

// récupérer la configuration des batteries
router.get("/:configId/batterie", authenticate, getBatterieByConfiguration);

// designer ces batteries
router.post("/:configId/designBatterie", authenticate, designAllocationBattery);

// sauvegarder la configuration des batteries
router.post("/:configId/saveBatterie", authenticate, saveBatterie);

// récupérer la configuration des régulateurs
router.get("/:configId/regulateur", authenticate, getRegulatorConfiguration);

// designer ces régulateurs
router.post(
  "/:configId/designRegulator",
  authenticate,
  designAllocationRegulator
);

// sauvegarder la configuration d'un régulateur
saveRegulatorConfiguration,
  router.post(
    "/:configId/saveRegulator",
    authenticate,
    saveRegulatorConfiguration
  );

// récupérer la configuration des onduleurs
router.get("/:configId/inverter", authenticate, getInverterConfig);

// designer ces onduleurs
router.post(
  "/:configId/designInverter",
  authenticate,
  designAllocationInverter
);

// sauvegarder la configuration d'un onduleur
router.post("/:configId/saveInverter", authenticate, saveInverterConfig);

export default router;
