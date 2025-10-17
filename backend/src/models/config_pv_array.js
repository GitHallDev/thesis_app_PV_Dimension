// src/models/config_pv_array.js

import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const ConfigPVArray = sequelize.define(
  "ConfigPVArray",
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    configuration_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    array_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    module_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    module_datasheet: {
      type: DataTypes.JSONB,
      allowNull: false,
    },
    tilt_deg: {
      type: DataTypes.NUMERIC,
      allowNull: false,
    },
    azimuth_deg: {
      type: DataTypes.NUMERIC,
      allowNull: false,
    },
    cell_number: {
      type: DataTypes.NUMERIC,
      allowNull: false,
    },
    shading: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    loss: {
      type: DataTypes.NUMERIC,
      allowNull: true,
      defaultValue: 14,
    },
  },
  {
    tableName: "config_pv_arrays",
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ["configuration_id", "array_name"],
      },
    ],
  }
);
export default ConfigPVArray
// module.exports = ConfigPVArray;
