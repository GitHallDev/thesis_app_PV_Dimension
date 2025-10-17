import Project from "../models/project.js";
import Configuration from "../models/configuration.js";
import ConfigLoadProfile from "../models/config_load_profile.js";
import Module from "../models/pv_module_composant.js";
import RegulatorComposant from "../models/regulateur_composant.js";
import BatteryComposant from "../models/battery_composant.js";
import OnduleurComposant from "../models/onduleur_composant.js";
import ConfigPVArray from "../models/config_pv_array.js";
import ConfigBatterie from "../models/config_batterie.js";
import ConfigRegulator from "../models/config_regulator.js";
import ConfigInverter from "../models/config_inverter.js";
import axios from "axios";
import { sequelize } from "../config/db.js";

// Créer un profil de consommation
export const consomationProfile = async (req, res) => {
  try {
    const { configId } = req.params;

    const { bill_mode, Ej_day_kwh, Ej_night_kwh, appliances } = req.body || {};

    const config = await Configuration.findByPk(configId);
    if (!config) {
      return res.status(404).json({ error: "Configuration introuvable" });
    }

    let details,
      Ej_day_wh = 0,
      Ej_night_wh = 0;

    if (bill_mode) {
      // Mode Facture
      if (!Number.isFinite(Ej_day_kwh) || !Number.isFinite(Ej_night_kwh)) {
        return res.status(400).json({
          error: "En mode facture, Ej_day_Kwh et Ej_night_Kwh sont requis",
        });
      }

      Ej_day_wh = Ej_day_kwh * 1000;
      Ej_night_wh = Ej_night_kwh * 1000;
      details = { Ej_day_kwh, Ej_night_kwh };
    } else {
      // Mode appareils
      if (!Array.isArray(appliances) || appliances.length === 0) {
        return res.status(400).json({
          error: "Le champ 'appliances est requis si bill_mode = false",
        });
      }

      details = appliances.map((a, idx) => {
        const name = a.name || `appareil_${idx}`;
        const qty = Number(a.qty);
        const powerW = Number(a.power_w);
        const hoursDay = Number(a.hours_day || 0);
        const hoursNight = Number(a.hours_night || 0);

        if (!qty || !powerW) {
          throw new Error(`Entré invalide pour ${name}`);
        }

        const PitemW = qty * powerW;
        const EdayItem = PitemW * hoursDay;
        const EnightItem = PitemW * hoursNight;

        Ej_day_wh += EdayItem;
        Ej_night_wh += EnightItem;

        return {
          name,
          qty,
          power_w: powerW,
          power_total_w: PitemW,
          hours_day: hoursDay,
          hours_night: hoursNight,
          energy_day_Wh: EdayItem,
          energy_night_Wh: EnightItem,
        };
      });
    }
    // Energie total dans une journée (jour + nuit)
    const Ej_total_wh = Ej_day_wh + Ej_night_wh;

    const profile = await ConfigLoadProfile.create({
      configuration_id: configId,
      mode: bill_mode ? "bill" : "appliances",
      details,
      Ej_day_wh,
      Ej_night_wh,
      Ej_total_wh,
    });
    return res.status(201).json(profile);
  } catch (error) {
    console.error(
      "Erreur lords de la définition du profil de consommeation: ",
      error
    );
    return res.status(400).json({ error: error.message });
  }
};

//Lire un profil de consommation
export const getConsommationProfileByConfiguration = async (req, res) => {
  try {
    const { configId } = req.params;
    const profile = await ConfigLoadProfile.findOne({
      where: { configuration_id: configId },
    });

    // if (!profile) {
    //   return res.status(404).json({
    //     error: "Aucun profil de consommation trouvé pour cette configuration",
    //   });
    // }

    res.status(200).json(profile);
  } catch (error) {
    console.error("Erreur lors de la récupération du profil", error);
    res.status(500).json({
      error: "Erreur lors de la récupération du profil",
      message: error.message,
    });
  }
};

// sauvegarder un profil de consommation
export const saveConsommationProfile = async (req, res) => {
  try {
    const { configId } = req.params;
    const { bill_mode, Ej_day_kwh, Ej_night_kwh, appliances } = req.body || {};

    const config = await Configuration.findByPk(configId);
    if (!config) {
      return res.status(404).json({ error: "Configuration introuvable" });
    }

    if (config.status === "archived") {
      return res.status(400).json({ error: "Configuration déjà archivée" });
    }

    let details,
      Ej_day_wh = 0,
      Ej_night_wh = 0;

    if (bill_mode) {
      // Mode Facture
      if (!Number.isFinite(Ej_day_kwh) || !Number.isFinite(Ej_night_kwh)) {
        return res.status(400).json({
          error: "En mode facture, Ej_day_Kwh et Ej_night_Kwh sont requis",
        });
      }

      Ej_day_wh = Ej_day_kwh * 1000;
      Ej_night_wh = Ej_night_kwh * 1000;
      details = { Ej_day_kwh, Ej_night_kwh };
    } else {
      // Mode appareils
      if (!Array.isArray(appliances) || appliances.length === 0) {
        return res.status(400).json({
          error: "Le champ 'appliances est requis si bill_mode = false",
        });
      }

      details = appliances.map((a, idx) => {
        const name = a.name || `appareil_${idx}`;
        const qty = Number(a.qty);
        const powerW = Number(a.power_w);
        const hoursDay = Number(a.hours_day || 0);
        const hoursNight = Number(a.hours_night || 0);

        if (!qty || !powerW) {
          throw new Error(`Entré invalide pour ${name}`);
        }

        const PitemW = qty * powerW;
        const EdayItem = PitemW * hoursDay;
        const EnightItem = PitemW * hoursNight;

        Ej_day_wh += EdayItem;
        Ej_night_wh += EnightItem;

        return {
          name,
          qty,
          power_w: powerW,
          power_total_w: PitemW,
          hours_day: hoursDay,
          hours_night: hoursNight,
          energy_day_Wh: EdayItem,
          energy_night_Wh: EnightItem,
        };
      });
    }
    // Energie total dans une journée (jour + nuit)
    const Ej_total_wh = Ej_day_wh + Ej_night_wh;

    // supprimer le profile de consommation existant
    await ConfigLoadProfile.destroy({
      where: {
        configuration_id: configId,
      },
    });

    const profile = await ConfigLoadProfile.create({
      configuration_id: configId,
      mode: bill_mode ? "bill" : "appliances",
      details,
      Ej_day_wh,
      Ej_night_wh,
      Ej_total_wh,
    });
    return res.status(201).json(profile);
  } catch (error) {
    console.error(
      "Erreur lords de la définition du profil de consommeation: ",
      error
    );
    return res.status(400).json({ error: error.message });
  }
};

// MODULE PV ARRAYS

async function getIrradiation(long, lat, year) {
  const url = `https://re.jrc.ec.europa.eu/api/v5_2/seriescalc?lat=${lat}&lon=${long}&startyear=${year}&endyear=${year}&outputformat=json`;
  const res = await axios.get(url);

  // Ex. moyenne journallière annuelle en kWh/m²/j
  const monthly = res.data.outputs.totals.fixed;
  const H = monthly["E_y"] / 365; // énergie annuelle / 365
  return H;
}

async function getIrradiationTMY(long, lat) {
  const url = `https://re.jrc.ec.europa.eu/api/v5_2/seriescalc?lat=${lat}&lon=${long}&outputformat=json`;
  const res = await axios.get(url);

  if (!res.data || !res.data.outputs) {
    return res.status(500).json({ error: "Réponse invalide de l'API PVGIS" });
  }

  const irradiation = res.data.outputs.tmy_hourly;

  // Retourner la série horaire (8760 valeurs)
  return res.status(200).json({
    configuration_id: id,
    location: { latitude, longitude },
    source: "PVGIS TMY",
    data: irradiation,
  });
}

// récupérer la production réel d'un module pour chaque array
export const getPvFields = async (req, res) => {
  try {
    const { configId } = req.params;
    const { pvArray } = req.body;

    // vérifier configuration
    const config = await Configuration.findByPk(configId);
    if (!config) {
      return res.status(404).json({ error: "Configuration introuvable" });
    }

    const project = await Project.findByPk(config.project_id);
    if (!project) {
      return res.status(404).json({ error: "Projet introuvable" });
    }

    // Vérifier coordonnées
    const lat = project.latitude ?? project.lat ?? null;
    const lon = project.longitude ?? project.lon ?? null;
    const alt = project.hauteur ?? project.alt ?? null;

    if (!lat || !lon || !alt) {
      return res.status(400).json({
        error: "La configuration doit contenir latitude, longitude et altitude",
      });
    }

    if (!pvArray || pvArray.configuration_id !== configId) {
      return res
        .status(404)
        .json({ error: "PV array introuvable pour cette configuration" });
    }

    // Extraire données module & géométrie
    const modulePowerW = Number(pvArray.module_power_w); // Wc
    const moduleDatasheet = pvArray.module_datasheet || {};
    const tilt = Number(pvArray.tilt_deg || 0);
    const aspect = Number(pvArray.azimuth_deg || 0); // PVGIS: aspect: 0=south, 90=west, -90=east
    const loss = 14;

    // Si modulePowerW manquant -> erreur
    if (!modulePowerW || Number.isNaN(modulePowerW) || modulePowerW <= 0) {
      return res
        .status(400)
        .json({ error: "module_power_w invalide pour ce PV array" });
    }

    // Appeler PVGIS PVcalc : on demande la production pour peakpower = modulePowerW / 1000 (kW)
    const peakpower = (modulePowerW / 1000).toFixed(6); // kW
    const pvcalcUrl = `https://re.jrc.ec.europa.eu/api/v5_2/PVcalc?lat=${lat}&lon=${lon}&peakpower=${peakpower}&angle=${tilt}&aspect=${aspect}&loss=${loss}&outputformat=json`;

    // Appel externe
    const pvgisResp = await axios.get(pvcalcUrl, { timeout: 20000 });
    if (
      !pvgisResp.data ||
      !pvgisResp.data.outputs ||
      !pvgisResp.data.outputs.totals
    ) {
      return res.status(500).json({ error: "Réponse inattendue de PVGIS" });
    }

    // PVGIS -> outputs.totals.fixed.E_y contient E annual (kWh/an) pour la configuration donnée
    // (attention : structure PVGIS peut varier selon version ; on essaye plusieurs chemins)
    const totals = pvgisResp.data.outputs.totals;
    const fixedTotals = totals.fixed || totals; // fallback
    const E_y_kwh = Number(fixedTotals.E_y ?? fixedTotals.E_y ?? 0); // kWh/an

    if (!E_y_kwh || Number.isNaN(E_y_kwh) || E_y_kwh <= 0) {
      // Si PVcalc ne retourne pas E_y, on renvoie l'objet brut pour debug
      return res.status(500).json({
        error: "Impossible d'obtenir E_y depuis PVGIS",
        raw: pvgisResp.data,
      });
    }

    const E_module_day_Wh = (E_y_kwh * 1000) / 365; // Wh/jour par module
    const E_module_year_Wh = E_y_kwh * 1000;

    return res.status(200).json({
      configuration_id: configId,
      //   pv_array_id: arrayId,
      location: { lat, lon },
      array: {
        array_name: pvArray.array_name,
        tilt_deg: tilt,
        azimuth_deg: aspect,
        module_name: pvArray.module_name,
        module_power_w: modulePowerW,
        module_datasheet: moduleDatasheet,
      },
      pvgis: {
        source: "PVGIS PVcalc v5.2",
        peakpower_kW: Number(peakpower),
        loss_percent: loss,
        raw_totals: fixedTotals,
      },
      yield: {
        annual_kwh_per_module: Number(E_y_kwh.toFixed(3)),
        annual_wh_per_module: Math.round(E_module_year_Wh),
        daily_wh_per_module: Number(E_module_day_Wh.toFixed(2)),
      },
    });
  } catch (error) {
    console.error(
      "Erreur PV yield:",
      error && error.message ? error.message : error
    );
    // Gérer cas limite PVGIS rate limit / busy
    if (error.response && error.response.status) {
      return res.status(502).json({
        error: `PVGIS error ${error.response.status}`,
        detail: error.response.data,
      });
    }
    return res
      .status(500)
      .json({ error: "Erreur interne lors de la récupération du yield PV" });
  }
};

// Helper: convertir azimut (0=nord, 90=est, 180=sud, 270=ouest) en aspect PVGIS (0=sud, 90=ouest, -90=est)
function convertAzimutToPVGIS(azimut) {
  let aspect = azimut - 180;
  if (aspect > 180) aspect -= 360;
  if (aspect < -180) aspect += 360;
  return aspect;
}

// Helper: calcul Wh/j par module via PVGIS (PVcalc)
export const getDailyYieldWhPerModuleModule = async (
  lat,
  lon,
  modulePowerW,
  tilt = 0,
  aspect = 0,
  loss = 14
) => {
  if (
    !lat ||
    !lon ||
    !modulePowerW ||
    tilt === undefined ||
    aspect === undefined
  ) {
    throw new Error("Paramètres manquants");
  }
  if (Number.isNaN(modulePowerW) || modulePowerW <= 0) {
    throw new Error("module_power_w invalide");
  }
  if (Number.isNaN(tilt) || tilt < 0 || tilt > 90) {
    throw new Error("tilt invalide");
  }
  if (Number.isNaN(aspect) || aspect < 0 || aspect > 360) {
    throw new Error("aspect invalide");
  }
  // convertir l'aspect pour PVGIS : 0=sud, 90=ouest, -90=est
  const aspectConverted = convertAzimutToPVGIS(aspect);
  const peakpower = (modulePowerW / 1000).toFixed(6); // kW
  const pvcalcUrl = `https://re.jrc.ec.europa.eu/api/v5_2/PVcalc?lat=${lat}&lon=${lon}&peakpower=${peakpower}&angle=${tilt}&aspect=${aspectConverted}&loss=${loss}&outputformat=json`;
  const resp = await axios.get(pvcalcUrl, { timeout: 20000 });
  console.log("response: ", resp);
  const totals = resp.data?.outputs?.totals;
  if (!totals) throw new Error("Réponse PVGIS invalide");
  const fixed = totals.fixed || totals;

  const E_y_kwh = Number(fixed.E_y); // kWh/an
  if (!E_y_kwh) throw new Error("E_y manquant dans réponse PVGIS");

  return (E_y_kwh * 1000) / 365; // Wh/jour/module
};

// Design allocation PV
export const designAllocationPv = async (req, res) => {
  try {
    const { configId } = req.params;
    const { pvArray, module_id } = req.body;

    // vérifier configuration
    const config = await Configuration.findByPk(configId);
    if (!config) {
      return res.status(404).json({ error: "Configuration introuvable" });
    }

    if (config.status === "archived") {
      return res.status(400).json({ error: "Configuration déjà archivée" });
    }

    // Vérifier le projet
    const project = await Project.findByPk(config.project_id);
    if (!project) {
      return res.status(404).json({ error: "Projet introuvable" });
    }

    // Vérifier coordonnées
    const lat = project.latitude ?? null;
    const lon = project.longitude ?? null;
    const alt = project.hauteur ?? null;

    if (!lat || !lon || !alt) {
      return res.status(400).json({
        error: "La configuration doit contenir latitude, longitude et altitude",
      });
    }

    // Profil de consomation
    const loadProfile = await ConfigLoadProfile.findOne({
      where: { configuration_id: configId },
    });
    if (!loadProfile) {
      return res
        .status(404)
        .json({ error: "Aucun profil de consommation défini" });
    }

    const E_req =
      config.type === "off-grid"
        ? Number(loadProfile.Ej_total_wh)
        : Number(loadProfile.Ej_day_wh); // besoin Wh/jour

    // PV arrays
    if (!pvArray || pvArray.length === 0) {
      return res.status(400).json({ error: "Aucun champ PV défini" });
    }

    // Check si un nom de champ se repète deux fois
    // Check for duplicate array names
    const arrayNames = new Set();
    for (const arr of pvArray) {
      if (arrayNames.has(arr.array_name)) {
        return res.status(400).json({
          error: "Duplication du nom d'un champ PV",
          detail: `le champ '${arr.array_name}' existe déjà`,
        });
      }
      arrayNames.add(arr.array_name);
    }

    // Calcul productivité de chaque array
    const results = [];

    const module = await Module.findByPk(module_id);
    if (!module) {
      return res.status(404).json({ error: "Module introuvable" });
    }

    let sumY = 0;
    let N_tol = 0;

    for (const arr of pvArray) {
      const Yi = await getDailyYieldWhPerModuleModule(
        lat,
        lon,
        module.puissance_crete,
        arr.tilt_deg,
        arr.azimuth_deg,
        arr?.loss
      );

      if (!arr.N || arr.N <= 0) {
        return res.status(500).json({
          error:
            "Le nombre de modules dans un champ PV doit être définis et supérieure à 0",
          details: `Nombre de modules dans le champ ${arr.array_name} invalide`,
        });
      }

      sumY += Yi;
      N_tol += arr.N;
      results.push({
        N: arr.N,
        arrayName: arr.array_name,
        productivite: Yi, // Wh/j/module
      });
    }
    if (sumY === 0) {
      return res.status(500).json({ error: "Somme des rendements nulle" });
    }

    // calcul de la productivité des champs PV
    results.forEach((r) => {
      r.P_pv_W = r.N * module.puissance_crete;
      r.production_Wh_day = Math.round(r.N * r.productivite);
    });

    // Production globale
    const prodTot = results.reduce((s, r) => s + r.production_Wh_day, 0);
    const coverage = (prodTot / E_req).toFixed(2);

    return res.status(200).json({
      configuration_id: configId,
      requirement_Wh_day: E_req,
      total_modules: N_tol,
      coverage_ratio: coverage,
      arrays: pvArray,
      results,
      prodTotal_wh_day: prodTot,
    });
  } catch (error) {
    console.error("Erreur allocation PV:", error.message);
    return res
      .status(500)
      .json({ error: "Erreur interne allocation PV", detail: error.message });
  }
};

export const shooseSystemTension = (peakpowerSystem) => {
  switch (peakpowerSystem) {
    case peakpowerSystem < 0:
      throw new Error("Puissance crêtedu systeme négative");
    case peakpowerSystem < 500:
      return 12;
    case peakpowerSystem >= 500 && peakpowerSystem < 2000:
      return 24;
    case peakpowerSystem >= 2000 && peakpowerSystem < 10000:
      return 48;
    case peakpowerSystem >= 10000:
      return undefined;
    default:
      return 24;
  }
};

// Fonction utilitaire pour dimensionner les champs PV (similaire à designAllocationPv)
export const computePvArraySizing = async (configId, pvArray, module_id) => {
  // vérifier configuration
  const config = await Configuration.findByPk(configId);
  if (!config) {
    throw new Error("Configuration introuvable");
  }

  // Vérifier le projet
  const project = await Project.findByPk(config.project_id);
  if (!project) {
    throw new Error("Projet introuvable");
  }

  // Vérifier coordonnées
  const lat = project.latitude ?? null;
  const lon = project.longitude ?? null;
  const alt = project.hauteur ?? null;

  if (!lat || !lon || !alt) {
    throw new Error(
      "La configuration doit contenir latitude, longitude et altitude"
    );
  }

  // Profil de consomation
  const loadProfile = await ConfigLoadProfile.findOne({
    where: { configuration_id: configId },
  });
  if (!loadProfile) {
    throw new Error("Aucun profil de consommation défini");
  }

  const E_req =
    config.type === "off-grid"
      ? Number(loadProfile.Ej_total_wh)
      : Number(loadProfile.Ej_day_wh); // besoin Wh/jour

  // PV arrays
  if (!pvArray || pvArray.length === 0) {
    throw new Error("Aucun champ PV défini");
  }

  // Calcul productivité de chaque array
  const results = [];

  const module = await Module.findByPk(module_id);
  if (!module) {
    throw new Error("Module introuvable");
  }

  let sumY = 0;
  let N_tol = 0;

  for (const arr of pvArray) {
    const Yi = await getDailyYieldWhPerModuleModule(
      lat,
      lon,
      module.puissance_crete,
      arr.tilt_deg,
      arr.azimuth_deg,
      arr?.loss
    );

    if (!arr.cell_number || arr.cell_number <= 0) {
      throw new Error(
        `Le nombre de modules dans un champ PV doit être défini et supérieur à 0 (champ: ${arr.array_name})`
      );
    }

    sumY += Yi;
    N_tol += arr.cell_number;
    results.push({
      N: arr.cell_number,
      arrayName: arr.array_name,
      productivite: Yi, // Wh/j/module
    });
  }
  if (sumY === 0) {
    throw new Error("Somme des rendements nulle");
  }

  // calcul de la productivité des champs PV
  results.forEach((r) => {
    r.P_pv_W = r.N * module.puissance_crete;
    r.production_Wh_day = Math.round(r.N * r.productivite);
  });

  // Production globale
  const prodTot = results.reduce((s, r) => s + r.production_Wh_day, 0);
  const coverage = (prodTot / E_req).toFixed(2);

  return {
    requirement_Wh_day: E_req,
    total_modules: N_tol,
    coverage_ratio: coverage,
    results,
    prodTotal_wh_day: prodTot,
  };
};

// récupérer les champs PV d'une configuration et ajouter le dimensionnement
export const getPvArrayByConfiguration = async (req, res) => {
  try {
    const { configId } = req.params;
    // vérifier configuration
    const config = await Configuration.findByPk(configId);
    if (!config) {
      return res.status(404).json({ error: "Configuration introuvable" });
    }
    // Récupérer les arrays
    const arrays = await ConfigPVArray.findAll({
      where: { configuration_id: configId },
    });

    if (arrays && arrays.length > 0) {
      const module_id = arrays[0].module_id;
      const pvArray = arrays.map((a) => ({
        array_name: a.array_name,
        tilt_deg: Number(a.tilt_deg),
        azimuth_deg: Number(a.azimuth_deg),
        shading: a.shading,
        cell_number: a.cell_number,
        loss: a.loss,
      }));

      // Appeler la fonction de dimensionnement
      let sizing = null;
      try {
        sizing = await computePvArraySizing(configId, pvArray, module_id);
      } catch (err) {
        sizing = { error: err.message };
      }

      return res.status(200).json({
        module_id,
        pvArray,
        sizing,
      });
    } else {
      return res.status(200).json({ pvArray: [] });
    }
  } catch (error) {
    console.error("Erreur récupération champs PV:", error.message);
    return res.status(500).json({
      error: "Erreur interne récupération champs PV",
      detail: error.message,
    });
  }
};

//  sauvegarder la configuration des champs pv
export const savePvArray = async (req, res) => {
  try {
    const { configId } = req.params;
    const { pvArray, module_id } = req.body;

    // vérifier configuration
    const config = await Configuration.findByPk(configId);
    if (!config) {
      return res.status(404).json({ error: "Configuration introuvable" });
    }

    if (config.status === "archived") {
      return res.status(400).json({ error: "Configuration déjà archivée" });
    }
    // Check si un nom de champ se repète deux fois
    // Check for duplicate array names
    const arrayNames = new Set();
    for (const arr of pvArray) {
      if (arrayNames.has(arr.array_name)) {
        return res.status(400).json({
          error: "Duplication du nom d'un champ PV",
          detail: `le champ '${arr.array_name}' existe déjà`,
        });
      }
      arrayNames.add(arr.array_name);
    }

    const module = await Module.findByPk(module_id);

    if (!module) {
      return res.status(400).json({
        error: "Module non trouvé",
      });
    }

    // supprimer les arrays existants
    await ConfigPVArray.destroy({
      where: {
        configuration_id: configId,
      },
    });

    // ajouter les nouveaux arrays
    // Utiliser une transaction pour garantir l'intégrité
    await sequelize.transaction(async (t) => {
      const arraysToCreate = pvArray.map((arr) => ({
        configuration_id: configId,
        array_name: arr.array_name,
        module_id: module_id,
        module_datasheet: module,
        tilt_deg: arr.tilt_deg,
        azimuth_deg: arr.azimuth_deg,
        shading: arr.shading,
        cell_number: arr.N,
        loss: arr.loss,
      }));
      await ConfigPVArray.bulkCreate(arraysToCreate, { transaction: t });
    });
    return res.status(200).json({
      message: "Champs PV sauvegardés avec succès",
    });
  } catch (error) {
    console.error("Erreur sauvegarde champs PV:", error.message);
    return res.status(500).json({
      error: "Erreur interne sauvegarde champs PV",
      detail: error.message,
    });
  }
};

// Design allocation battery
export const designAllocationBattery = async (req, res) => {
  try {
    const { configId } = req.params;
    const { battery_id, Nj, system_voltage } = req.body;

    // vérifier configuration
    const config = await Configuration.findByPk(configId);
    if (!config) {
      return res.status(404).json({ error: "Configuration introuvable" });
    }

    if (config.status === "archived") {
      return res.status(400).json({ error: "Configuration déjà archivée" });
    }
    // Profil de consomation
    const loadProfile = await ConfigLoadProfile.findOne({
      where: { configuration_id: configId },
    });
    if (!loadProfile) {
      return res
        .status(404)
        .json({ error: "Aucun profil de consommation défini" });
    }

    const E_req =
      config.type === "off-grid"
        ? Number(loadProfile.Ej_total_wh)
        : Number(loadProfile.Ej_day_wh); // besoin Wh/jour

    const battery = await BatteryComposant.findByPk(battery_id);

    // Energie de stockage
    // 𝐄𝐬 = 𝐄_req ∗ 𝐍𝐣  with  E_req : Energie Journalière ; Nj : nombre de jour d’autonomie.
    let Es = 0;
    if (!Nj || Nj <= 0) {
      Es = loadProfile.Ej_night_wh;
    } else {
      Es = E_req * Nj;
    }

    // Energie d'une batterie
    // 𝐄𝐛 = 𝐂𝐛 ∗ 𝐔𝐛  with  Cb : capacité d’une batterie en Ah; Ub : tension d’une batterie.
    const Eb = battery.capacity * battery.tension;

    // Nombre de batteries
    // 𝐍𝐛 = 𝐄𝐬 / 𝐄𝐛 ∗ 𝐃  with  Es : Energie de stockage en KWh ; Eb : Energie d’une batterie en KWh; D : Profondeur de décharge en %.
    const Nb = Math.ceil(Es / (Eb * (battery.dod / 100)));

    // Capacité du parc de batterries
    // 𝐂𝐩 = 𝐍𝐛 ∗ 𝐂𝐛  with Nb : Nombre de batterie ;  Cb : Capacité d’une batterie.
    const Cp = Nb * battery.capacity;

    // Nombre de baterrie en série
    // Nbs= Us/Ub = Uf/Ub  with  Us : tension de stockage ;  Uf : tension de fonctionnement ;   Ub : tension d’une batterie.
    const Nbs = Math.ceil(system_voltage / battery.tension);

    // Nombre de batteries en parallèle
    // Nbp= Nb/Nbs  with Nb : nombre de batterie ; Nbs : nombre de batterie en série .
    const Nbp = Math.ceil(Nb / Nbs);

    return res.status(200).json({
      configuration_id: configId,
      battery_id,
      consommation_profil: loadProfile,
      energie_stockage: Es,
      energie_batterie: Eb,
      number_batterie: Nb,
      parc_capacity: Cp,
      batterie_serie: Nbs,
      batterie_parallele: Nbp,
    });
  } catch (error) {
    console.error("Erreur allocation batterie:", error.message);
    return res.status(500).json({
      error: "Erreur interne allocation batterie",
      detail: error.message,
    });
  }
};

// sauvegarder la configuration des batteries
export const saveBatterie = async (req, res) => {
  try {
    const { configId } = req.params;
    const { battery_id, Nj, number_batterie } = req.body;

    if (
      !battery_id ||
      !Nj ||
      Nj < 0 ||
      !number_batterie ||
      number_batterie <= 0
    ) {
      return res
        .status(400)
        .json({ error: "Paramètres invalides pour la configuration batterie" });
    }

    // vérifier configuration
    const config = await Configuration.findByPk(configId);
    if (!config) {
      return res.status(404).json({ error: "Configuration introuvable" });
    }

    if (config.status === "archived") {
      return res.status(400).json({ error: "Configuration déjà archivée" });
    }

    // vérifier batterie
    const battery = await BatteryComposant.findByPk(battery_id);
    if (!battery) {
      return res.status(404).json({ error: "Batterie introuvable" });
    }

    // récuperer la configuration des batteries
    let configBatterie = await ConfigBatterie.findOne({
      where: { configuration_id: configId },
    });

    // supprimer la configuration précédente si elle existe
    await ConfigBatterie.destroy({
      where: {
        configuration_id: configId,
      },
    });

    // sauvegarder la nouvelle configuration
    configBatterie = await ConfigBatterie.create({
      configuration_id: configId,
      battery_id,
      Nj,
      number_batterie,
      battery_datasheet: battery,
    });

    return res.status(200).json({
      message: "Configuration batterie sauvegardée avec succès",
      configuration_id: configId,
      batterieConfiguration: configBatterie,
    });
  } catch (error) {
    console.error("Erreur sauvegarde batterie:", error.message);
    return res.status(500).json({
      error: "Erreur interne sauvegarde batterie",
      detail: error.message,
    });
  }
};

// fonction utilitaire pour dimensionner les batteries
export const computeBatterieSizing = async (
  batterieConfig,
  configType,
  system_voltage
) => {
  if (!batterieConfig) {
    throw new Error("Configuration batterie introuvable");
  }

  // récupérer le profil de consommation
  const loadProfile = await ConfigLoadProfile.findOne({
    where: { configuration_id: batterieConfig.configuration_id },
  });
  if (!loadProfile) {
    throw new Error("Aucun profil de consommation défini");
  }

  // récupérer la batterie
  const battery = await BatteryComposant.findByPk(batterieConfig.battery_id);
  if (!battery) {
    throw new Error("Batterie introuvable");
  }

  // Calculs similaires à designAllocationBattery
  const E_req =
    configType === "off-grid"
      ? Number(loadProfile.Ej_total_wh)
      : Number(loadProfile.Ej_day_wh);

  // Energie de stockage
  let Es = 0;
  if (!batterieConfig.Nj || batterieConfig.Nj <= 0) {
    Es = loadProfile.Ej_night_wh;
  } else {
    Es = E_req * batterieConfig.Nj;
  }

  // Energie d'une batterie
  const Eb = battery.capacity * battery.tension;

  // Nombre de batteries
  const Nb = Math.ceil(Es / (Eb * (battery.dod / 100)));

  // Capacité du parc de batteries
  const Cp = Nb * battery.capacity;

  // Nombre de batteries en série
  const Nbs = Math.ceil(system_voltage / battery.tension);

  // Nombre de batteries en parallèle
  const Nbp = Math.ceil(Nb / Nbs);

  return {
    configuration_id: batterieConfig.configuration_id,
    battery_id: batterieConfig.battery_id,
    consommation_profil: loadProfile,
    energie_stockage: Es,
    energie_batterie: Eb,
    number_batterie: Nb,
    parc_capacity: Cp,
    batterie_serie: Nbs,
    batterie_parallele: Nbp,
  };
};

// récupérer la configuration des batteries
export const getBatterieByConfiguration = async (req, res) => {
  try {
    const { configId } = req.params;

    // vérifier configuration
    const config = await Configuration.findByPk(configId);
    if (!config) {
      return res.status(404).json({ error: "Configuration introuvable" });
    }

    // récupérer la configuration des batteries
    const batterieConfig = await ConfigBatterie.findOne({
      where: { configuration_id: configId },
    });

    if (batterieConfig) {
      // Appeler la fonction utilitaire de dimensionnement
      let sizing = await computeBatterieSizing(
        batterieConfig,
        config.type,
        config.system_voltage
      );

      return res.status(200).json({
        ...batterieConfig.toJSON(),
        sizing,
      });
    }
    return res.status(200).json(batterieConfig);
  } catch (error) {
    console.error("Erreur récupération configuration batterie:", error.message);
    return res.status(500).json({
      error: "Erreur interne récupération configuration batterie",
      detail: error.message,
    });
  }
};

// Design Allocation regulator
export const designAllocationRegulator = async (req, res) => {
  try {
    const { configId } = req.params;
    const { Ns, regulateur_id } = req.body;

    // vérifier configuration
    const config = await Configuration.findByPk(configId);
    if (!config) {
      return res.status(404).json({ error: "Configuration introuvable" });
    }

    if (config.status === "archived") {
      return res.status(400).json({ error: "Configuration déjà archivée" });
    }
    // récupérer les données de configuration des champ pv
    const PVarrays = await ConfigPVArray.findAll({
      where: {
        configuration_id: configId,
      },
    });

    if (PVarrays.length === 0) {
      return res.status(404).json({ error: "Aucun champ PV trouvé" });
    }

    // Récupérer le régulateur
    const regulateur = await RegulatorComposant.findByPk(regulateur_id);
    if (!regulateur) {
      throw new Error("Régulateur introuvable");
    }

    // Récupérer le module
    const module = await Module.findByPk(PVarrays[0].module_id);
    if (!module) {
      throw new Error("Module introuvable");
    }

    // calculer la puissance totale du champ PV
    let Ppv = 0;
    let N_tot = 0;
    PVarrays.forEach((arr) => {
      N_tot += arr.cell_number;
      Ppv += arr.cell_number * module.puissance_crete;
    });
    if (!Ns || Ns <= 0) {
      return res
        .status(400)
        .json({ error: "Nombre de cellule en série doit être supérieur à 0" });
    }

    if (N_tot % 2 === 0 && Ns % 2 !== 0 && Ns !== 1) {
      return res.status(400).json({
        error:
          "Nombre de cellule en série doit être pair si le nombre total de cellule est pair",
      });
    }
    if (N_tot % 2 !== 0 && Ns % 2 === 0) {
      return res.status(400).json({
        error:
          "Nombre de cellule en série doit être impair si le nombre total de cellule est impair",
      });
    }

    if (N_tot % Ns !== 0) {
      return res.status(400).json({
        error:
          "Nombre de cellule totale doit être divisible par le nombre de cellule en série",
      });
    }

    // Le courant nominal de régulation
    // Ireg = Ppv / Us with Ppv : puissance totale du champ PV ;  Us : tension de stockage. sachant que Us=Uf
    const Us = config.system_voltage;
    if (!Us) {
      return res
        .status(404)
        .json({ error: "Tension de fonctionnement du systeme introuvable" });
    }

    const Ireg = Math.ceil(Ppv / Us);
    // La tension nominale de régulation
    // Ureg = Voc * Ns * 1.5  with  Voc : tension à vide d’un panneau ; Ns : nombre de cellule en série.
    const Ureg = Math.ceil(module.tension_a_vide * Ns * 1.5);

    // console.log("Courant max: ", regulateur.courant_charge_max);
    // console.log("Ireg: ", Ireg);
    // Calculer le nombre de régulateur nécessaire
    const Nreg = Math.ceil(Ireg / regulateur.courant_charge_max);

    // courant total du régulateur
    const Ireg_total = Nreg * regulateur.courant_charge_max;
    return res.status(200).json({
      configuration_id: configId,
      Ns,
      Ppv,
      Us,
      Ireg,
      Nreg,
      regulateur_id,
      Ireg_total,
      courant_charge_max_regulateur: regulateur.courant_charge_max,
      Ureg,
      // Ireg,
      // Ureg: config.system_voltage,
    });
  } catch (error) {
    console.error("Erreur allocation régulateur:", error.message);
    return res.status(500).json({
      error: "Erreur interne allocation régulateur",
      detail: error.message,
    });
  }
};

// récupérer la configuration du regulateur
export const getRegulatorConfiguration = async (req, res) => {
  try {
    const { configId } = req.params;

    // Récupérer la configuration du régulateur
    const regulatorConfig = await ConfigRegulator.findOne({
      where: {
        configuration_id: configId,
      },
    });

    if (regulatorConfig) {
      // Calculer le dimensionnement avec la fonction utilitaire
      const dimensionnement = await dimensionnerRegulateur(
        configId,
        regulatorConfig.regulator_id,
        regulatorConfig.cell_strings
      );

      // Combiner les résultats
      return res.status(200).json({
        ...regulatorConfig.toJSON(),
        sizing: dimensionnement,
      });
    }

    return res.status(200).json(regulatorConfig);
  } catch (error) {
    console.error(
      "Erreur récupération configuration régulateur:",
      error.message
    );
    return res.status(500).json({
      error: "Erreur interne récupération configuration régulateur",
      detail: error.message,
    });
  }
};

// Fonction utilitaire pour le dimensionnement du régulateur
export const dimensionnerRegulateur = async (configId, regulateur_id, Ns) => {
  // Vérifier la configuration
  const config = await Configuration.findByPk(configId);
  if (!config) {
    throw new Error("Configuration introuvable");
  }

  // Récupérer les données de configuration des champs PV
  const PVarrays = await ConfigPVArray.findAll({
    where: {
      configuration_id: configId,
    },
  });

  if (PVarrays.length === 0) {
    throw new Error("Aucun champ PV trouvé");
  }

  // Récupérer le régulateur
  const regulateur = await RegulatorComposant.findByPk(regulateur_id);
  if (!regulateur) {
    throw new Error("Régulateur introuvable");
  }

  // Récupérer le module
  const module = await Module.findByPk(PVarrays[0].module_id);
  if (!module) {
    throw new Error("Module introuvable");
  }

  // Calculer la puissance totale du champ PV
  const N_tot = PVarrays.reduce((acc, arr) => acc + arr.cell_number, 0);
  const Ppv = N_tot * module.puissance_crete;

  // Vérifications de compatibilité
  if (N_tot % 2 === 0 && Ns % 2 !== 0 && Ns !== 1) {
    throw new Error(
      "Nombre de cellule en série doit être pair si le nombre total de cellule est pair"
    );
  }
  if (N_tot % 2 !== 0 && Ns % 2 === 0) {
    throw new Error(
      "Nombre de cellule en série doit être impair si le nombre total de cellule est impair"
    );
  }
  if (N_tot % Ns !== 0) {
    throw new Error(
      "Nombre de cellule totale doit être divisible par le nombre de cellule en série"
    );
  }

  // Tension du système
  const Us = config.system_voltage;
  if (!Us) {
    throw new Error("Tension de fonctionnement du systeme introuvable");
  }

  // Calculs
  const Ireg = Math.ceil(Ppv / Us);
  const Nreg = Math.ceil(Ireg / regulateur.courant_charge_max);
  const Ireg_total = Nreg * regulateur.courant_charge_max;
  const Ureg = Math.ceil(module.tension_a_vide * Ns * 1.5);
  return {
    configuration_id: configId,
    Ns,
    Ppv,
    Us,
    Ireg,
    Nreg,
    regulateur_id,
    Ireg_total,
    Ureg,
    courant_charge_max_regulateur: regulateur.courant_charge_max,
  };
};

// Sauvegarder la configuration du régulateur
export const saveRegulatorConfiguration = async (req, res) => {
  try {
    const { configId } = req.params;
    const { regulateur_id, Ns } = req.body;

    // Vérifier la configuration
    const config = await Configuration.findByPk(configId);
    if (!config) {
      throw new Error("Configuration introuvable");
    }

    if (config.status === "archived") {
      return res.status(400).json({ error: "Configuration déjà archivée" });
    }

    // Utiliser la fonction de dimensionnement
    const dimensionnement = await dimensionnerRegulateur(
      configId,
      regulateur_id,
      Ns
    );

    // Récupérer le régulateur pour ses caractéristiques
    const regulateur = await RegulatorComposant.findByPk(regulateur_id);

    // Supprimer l'ancienne configuration
    await ConfigRegulator.destroy({
      where: { configuration_id: configId },
    });

    // Créer ou mettre à jour la configuration
    await ConfigRegulator.findOrCreate({
      where: { configuration_id: configId },
      defaults: {
        regulator_id: regulateur_id,
        regulator_datasheet: regulateur.datasheet || {},
        cell_strings: Ns,
      },
    });

    return res.status(201).json({
      regulateur_id,
      Ns,
      sizing: dimensionnement,
    });
  } catch (error) {
    console.error("Erreur sauvegarde configuration régulateur:", error.message);
    return res.status(500).json({
      error: "Erreur interne sauvegarde configuration régulateur",
      detail: error.message,
    });
  }
};

// Fonction utilitaire pour dimensionner les onduleurs
export const dimensionnerOnduleurs = async (configId, typeReseau) => {
  // Vérifier configuration
  const config = await Configuration.findByPk(configId);
  if (!config) {
    throw new Error("Configuration introuvable");
  }

  if (config.status === "archived") {
    return res.status(400).json({ error: "Configuration déjà archivée" });
  }
  // Récupérer les champs PV
  const pvArrays = await ConfigPVArray.findAll({
    where: { configuration_id: configId },
  });

  if (!pvArrays || pvArrays.length === 0) {
    throw new Error("Aucun champ PV défini pour cette configuration");
  }

  // Récupérer le module PV
  const moduleId = pvArrays[0].module_id;
  const module = await Module.findByPk(moduleId);
  if (!module) {
    throw new Error("Module PV introuvable");
  }

  // Calculer la puissance crête totale
  let puissanceCreteTotale = 0;
  for (const array of pvArrays) {
    puissanceCreteTotale += array.cell_number * module.puissance_crete;
  }

  // Récupérer tous les onduleurs
  const onduleurs = await OnduleurComposant.findAll();
  if (!onduleurs || onduleurs.length === 0) {
    throw new Error("Aucun onduleur disponible");
  }

  // Calculer les paramètres pour chaque champ PV
  const nbOrientations = new Set(pvArrays.map((a) => a.azimuth_deg)).size;
  const voc = module.tension_a_vide;
  const vmp = module.tension_puissance_maximale;
  const isc = module.courant_court_circuit;
  const imp = module.courant_puissance_maximale;

  // Calculer les paramètres pour chaque champ PV
  let vString = 0;
  let vMpptString = 0;
  let iTotal = 0;

  // On suppose que tous les champs PV sont connectés en parallèle
  // et que chaque champ a le même nombre de modules en série

  const regulatorConfig = await ConfigRegulator.findOne({
    where: { configuration_id: configId },
  });

  const nbModulesSerie = regulatorConfig?.cell_strings || 1;
  vString = voc * nbModulesSerie;
  vMpptString = vmp * nbModulesSerie;

  // Courant total = somme des courants de tous les champs en parallèle
  for (const array of pvArrays) {
    const nbStrings = array.cell_number / nbModulesSerie;
    iTotal += isc * nbStrings;
  }

  // Filtrer les onduleurs compatibles
  const compatibles = onduleurs.filter((ond) => {
    // Puissance
    if (puissanceCreteTotale > ond.puissance_nominale_AC * 1.2) return false;

    // Tension
    if (vString > ond.tension_entree_max_DC) return false;

    // Plage MPPT
    if (vMpptString < ond.plage_MPPT_min || vMpptString > ond.plage_MPPT_max)
      return false;

    // Courant
    if (iTotal > ond.courant_entree_max) return false;

    // Type de réseau
    if (ond.type_sortie !== typeReseau) return false;

    return true;
  });

  // console.log("Onduleurs compatibles: ", compatibles);
  return {
    configuration_id: configId,
    typeReseau,
    onduleurs: compatibles,
    parametres: {
      puissanceCreteTotale,
      vString,
      vMpptString,
      iTotal,
      nbOrientations,
      nbModulesSerie,
    },
  };
};

// Récupérer la configuration d'un onduleur
export const getInverterConfig = async (req, res) => {
  try {
    const { configId } = req.params;
    const inverterConfig = await ConfigInverter.findOne({
      where: { configuration_id: configId },
    });

    // if (!inverterConfig) {
    //   return res.status(404).json({ error: "Configuration d'onduleur introuvable" });
    // }

    if (inverterConfig) {
      // Vérifier si l'onduleur est toujours compatible avec la configuration actuelle

      // const typeReseau = "AC"; // Valeur par défaut, à ajuster selon votre logique
      const dimensionnement = await dimensionnerOnduleurs(
        configId,
        inverterConfig.typeReseau
      );

      // Vérifier si l'onduleur configuré est toujours dans la liste des onduleurs compatibles
      const onduleurCompatible = dimensionnement.onduleurs.some(
        (ond) => ond.id === inverterConfig?.inverter_id
      );

      if (!onduleurCompatible) {
        return res.status(409).json({
          error:
            "L'onduleur configuré n'est plus compatible avec la configuration actuelle",
          inverterConfig,
          dimensionnement,
        });
      }

      // Ajouter les informations de dimensionnement à la réponse
      return res.status(200).json({
        ...inverterConfig.toJSON(),
        dimensionnement,
      });
    }
    return res.status(200).json(inverterConfig);
  } catch (error) {
    console.error(
      "Erreur lors de la récupération de la configuration de l'onduleur",
      error
    );
    return res.status(500).json({
      error: "Erreur lors de la récupération de la configuration de l'onduleur",
    });
  }
};

// Sauvegarder la configuration d'un onduleur
export const saveInverterConfig = async (req, res) => {
  try {
    const { configId } = req.params;
    const { inverter_id, typeReseau } = req.body;

    // Vérifier si la configuration existe
    const config = await Configuration.findByPk(configId);
    if (!config) {
      return res.status(404).json({ error: "Configuration introuvable" });
    }

        if (config.status === "archived") {
      return res.status(400).json({ error: "Configuration déjà archivée" });
    }
    // vérifier l'onduleur
    const inverter = await OnduleurComposant.findByPk(inverter_id);
    if (!inverter) {
      return res.status(404).json({ error: "Onduleur introuvable" });
    }

    // Supprimer la configuration existante s'il y en a une
    await ConfigInverter.destroy({
      where: { configuration_id: configId },
    });

    // Créer la nouvelle configuration
    const inverterConfig = await ConfigInverter.create({
      configuration_id: configId,
      inverter_id,
      typeReseau,
      inverter_datasheet: inverter || {},
    });

    return res.status(201).json(inverterConfig);
  } catch (error) {
    console.error(
      "Erreur lors de la sauvegarde de la configuration de l'onduleur",
      error
    );
    return res.status(500).json({
      error: "Erreur lors de la sauvegarde de la configuration de l'onduleur",
    });
  }
};

// Design Allocation inverter
export const designAllocationInverter = async (req, res) => {
  try {

    const { configId } = req.params;

    let {
      // nbPanneaux,
      // puissanceUnitaire,
      // voc,
      // isc,
      nbSerie,
      // nbParallele,
      typeReseau,
      // nbOrientations,
    } = req.body;

    // Vérifier la configuration
    const config = await Configuration.findByPk(configId);
    if (!config) {
      return res.status(404).json({ error: "Configuration introuvable" });
    }

            if (config.status === "archived") {
      return res.status(400).json({ error: "Configuration déjà archivée" });
    }
    
    // récupérer les données de configuration des champ pv
    const PVarrays = await ConfigPVArray.findAll({
      where: {
        configuration_id: configId,
      },
    });

    if (PVarrays.length === 0) {
      return res.status(404).json({ error: "Aucun champ PV trouvé" });
    }

    // Récupérer le module PV
    const moduleId = PVarrays[0].module_id;
    const module = await Module.findByPk(moduleId);
    if (!module) {
      throw new Error("Module PV introuvable");
    }

    // Calculer la puissance crête totale
    let puissanceCreteTotale = 0;
    for (const array of PVarrays) {
      puissanceCreteTotale += array.cell_number * module.puissance_crete;
    }

    // Récupérer tous les onduleurs
    const onduleurs = await OnduleurComposant.findAll();
    if (!onduleurs || onduleurs.length === 0) {
      throw new Error("Aucun onduleur disponible");
    }

    // Calculer les paramètres pour chaque champ PV
    const nbOrientations = new Set(PVarrays.map((a) => a.azimuth_deg)).size;
    const voc = module.tension_a_vide;
    const vmp = module.tension_puissance_maximale;
    const isc = module.courant_court_circuit;
    const imp = module.courant_puissance_maximale;

    // Calculer les paramètres pour chaque champ PV
    let vString = 0;
    let vMpptString = 0;
    let iTotal = 0;

    // On suppose que tous les champs PV sont connectés en parallèle
    // et que chaque champ a le même nombre de modules en série

    const regulatorConfig = await ConfigRegulator.findOne({
      where: { configuration_id: configId },
    });

    const nbModulesSerie = regulatorConfig?.cell_strings || 1;
    vString = voc * nbModulesSerie;
    vMpptString = vmp * nbModulesSerie;

    // Courant total = somme des courants de tous les champs en parallèle
    for (const array of PVarrays) {
      const nbStrings = array.cell_number / nbModulesSerie;
      iTotal += isc * nbStrings;
    }

    // Filtrer les onduleurs compatibles
    const compatibles = onduleurs.filter((ond) => {
      // Puissance
      if (puissanceCreteTotale > ond.puissance_nominale_AC * 1.2) return false;

      // Tension
      if (vString > ond.tension_entree_max_DC) return false;

      // Plage MPPT
      if (vMpptString < ond.plage_MPPT_min || vMpptString > ond.plage_MPPT_max)
        return false;

      // Courant
      if (iTotal > ond.courant_entree_max) return false;

      // Type de réseau
      if (ond.type_sortie !== typeReseau) return false;

      return true;
    });

    // const nbPanneaux = PVarrays.reduce((acc, arr) => acc + arr.cell_number, 0);
    // // données d'entrer
    // const voc = module.tension_a_vide;
    // const isc = module.courant_court_circuit;
    // const puissanceUnitaire = module.puissance_crete;
    // const nbOrientations = PVarrays.length;

    // // 1./Calculs PV
    // const pdc = nbPanneaux * puissanceUnitaire; // Puissance crête DC
    // const vString = Math.ceil(nbSerie * voc); // Tension d'un string
    // const vMpptString = nbSerie * module.tension_puissance_maximale; //
    // const iString = isc; // Courant d'un string
    // const iTotal = iString * (nbPanneaux / nbSerie); // Courant total
    // let ratio = 0;

    // // 3. Filtrer selon les critères
    // const compatibles = onduleurs.filter((ond) => {
    //   // Puissance (DC/AC ratio)
    //   ratio = pdc / ond.puissance_nominale_AC;
    //   // console.log("ratio: ", ratio);
    //   // (Si Ratio < 0.8 :  Ça veut dire que l’onduleur est « surdimensionné » par rapport aux panneaux.Si Ratio > 1.2 : Les panneaux sont « trop » puissants par rapport à l’onduleur.
    //   // if (ratio < 0.8 || ratio > 1.2) return false;

    //   // Tension
    //   // Si  Vstring >Vdc,max → risque de casser l’onduleur.
    //   if (vString > ond.tension_entree_max_DC) return false; //Tension d’entrée max (Vdc max)

    //   // Plage MPPT (Vmppt_min – Vmppt_max) L’onduleur ne peut suivre le point de puissance max que si la tension du champ PV est dans cette plage.
    //   if (vMpptString < ond.plage_MPPT_min || vMpptString > ond.plage_MPPT_max)
    //     return false;

    //   // Courant Itotal​=Np​×Isc,module​ with Np : nombre de panneaux en parralléle et Isc courant de courtcircuit d'un module pv
    //   // Si Itotal > Imax,onduleur, l’onduleur ne peut pas gérer tout ce courant → risque de surchauffe ou panne.
    //   // console.log("itotal: ", iTotal);

    //   if (iTotal > ond.courant_entree_max) return false;
    //   // MPPT
    //   // if (nbOrientations > ond.nbr_tracker_MPPT) return false;

    //   // Type de réseau
    //   if (ond.type_sortie !== typeReseau) return false;

    //   return true;
    // });

    // return compatibles;
    // 4. Retourner la liste des onduleurs compatibles
    return res.status(200).json({
      configuration_id: configId,
      puissanceCreteTotale,
      nbModulesSerie,
      nbOrientations,
      iTotal,
      vString,
      vMpptString,
      typeReseau,
      onduleurs: compatibles,
    });
  } catch (error) {
    console.error("Erreur allocation onduleur:", error.message);
    return res.status(500).json({
      error: "Erreur interne allocation onduleur",
      detail: error.message,
    });
  }
};

// module.exports = {
//   getConsommationProfileByConfiguration,
//   saveConsommationProfile,
//   getPvFields,
//   designAllocationPv,
//   getPvArrayByConfiguration,
//   designAllocationBattery,
//   saveBatterie,
//   getBatterieByConfiguration,
//   designAllocationRegulator,
//   getRegulatorConfiguration,
//   saveRegulatorConfiguration,
//   designAllocationInverter,
//   savePvArray,
//   getInverterConfig,
//   saveInverterConfig,
// };

