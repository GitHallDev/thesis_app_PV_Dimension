import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const ConfigRegulator = sequelize.define(
  "config_regulator",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    configuration_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "configuration",
        key: "id",
      },
    },
    regulator_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "regulator_composant",
        key: "id",
      },
    },
    regulator_datasheet: {
      type: DataTypes.JSONB,
      allowNull: false,
    },
    cell_strings: {
      // Nombre de strings de panneaux par régulateur
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
  },
  {
    tableName: "config_regulator",
    timestamps: true,
    updatedAt: false,
  }
);

export default ConfigRegulator
// module.exports = ConfigRegulator;
