import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const RegulateurComposant = sequelize.define(
  "RegulateurComposant",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4, // Génère un UUID par défaut
      primaryKey: true,
    },
    fabricant: {
      // Fabricant : Compatibilité et support
      type: DataTypes.STRING,
      allowNull: false,
    },
    model: {
      // Référence / Modèle : Identification
      type: DataTypes.STRING,
      allowNull: false,
    },

    dimension_longueur: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    dimension_largeur: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    dimension_hauteur: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    poids: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    prix: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    id_owner: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    tension_systeme: {
      // Tension du système (12V, 24V, 48V, etc.) : Compatibilité avec le système
      type: DataTypes.STRING,
      allowNull: false,
    },
    courant_charge_max: {
      // Courant de charge maximum (A) : Capacité de gestion du courant
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    puissance_pv_max: {
      // Puissance PV maximum (W) : Capacité de gestion de la puissance
      type: DataTypes.STRING,
      allowNull: false,
    },
    entree_pv_max: {
      // Tension d'entrée PV maximum (V) : Compatibilité avec les panneaux solaires
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    rendement: {
      // Rendement (%) : Efficacité de conversion
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    notes: {
      // Notes supplémentaires : Informations additionnelles
      type: DataTypes.TEXT,
      allowNull: true,
    },
    is_public: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    tableName: "regulateur_composant",
    timestamps: true,
    updatedAt: false,
  }
);

export default RegulateurComposant;
// module.exports = RegulateurComposant;
