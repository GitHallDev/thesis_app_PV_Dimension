import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const ConfigBatterie = sequelize.define(
  "config_batterie",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    configuration_id: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      references: {
        model: "configuration",
        key: "id",
      },
    },
    battery_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "battery_composant",
        key: "id",
      },
    },
    battery_datasheet: {
      type: DataTypes.JSONB,
      allowNull: false,
    },
    Nj: {
      // Nombre de jours d'autonomie
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    number_batterie: {
      // Nombre total de batteries
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: "config_batterie",
    timestamps: true,
    updatedAt: false,
  }
);

export default ConfigBatterie
// module.exports = ConfigBatterie;
