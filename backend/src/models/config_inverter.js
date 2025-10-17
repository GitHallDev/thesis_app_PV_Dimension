import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const ConfigInverter = sequelize.define(
  "config_inverter",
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
    inverter_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "onduleur_composant",
        key: "id",
      },
    },
    inverter_datasheet: {
      type: DataTypes.JSONB,
      allowNull: false,
    },
    typeReseau: {
      type: DataTypes.ENUM("MonoPhasé", "Biphasé", "Triphasé"),
      allowNull: false,
    }
  },
  {
    tableName: "config_inverter",
    timestamps: true,
    updatedAt: false,
  }
);

export default ConfigInverter
// module.exports = ConfigInverter;
