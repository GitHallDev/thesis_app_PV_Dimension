import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const BatteryComposant = sequelize.define(
  "battery_composant",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    capacity: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    tension: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    dod: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    fabricant: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    model: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    technologie: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    energie: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    rendement: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    life_duration: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    poids: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    longueur: {
      type: DataTypes.NUMERIC,
      allowNull: true,
    },
    largeur: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    hauteur: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    prix: {
      type: DataTypes.NUMERIC,
      allowNull: true,
    },
    id_owner: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    is_public: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    tableName: "battery_composant",
    timestamps: true,
    updatedAt: false,
  }
);

export default BatteryComposant;
// module.exports= BatteryComposant;
