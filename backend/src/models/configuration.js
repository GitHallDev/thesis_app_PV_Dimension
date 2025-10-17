// src/models/configuration.js

import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Configuration = sequelize.define(
  "Configuration",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    project_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        len: [2, 100],
      },
    },
    description: {
      type: DataTypes.TEXT,
    },
    status: {
      type: DataTypes.ENUM(
        "draft",
        "ready",
        "queued",
        "running",
        "succeeded",
        "failed",
        "archived"
      ),
      defaultValue: "draft",
    },
    is_baseline: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    based_on_configuration_id: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    version: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
    },
    system_voltage: {
      type: DataTypes.NUMERIC,
      allowNull: true,
      defaultValue: 24,
    },
    type: {
      type: DataTypes.ENUM("off-grid", "grid-tied"),
      defaultValue: "off-grid",
    },
    locked_at: {
      type: DataTypes.DATE,
    },
    locked_by: {
      type: DataTypes.UUID,
    },
  },
  {
    tableName: "configurations",
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ["project_id", "name"],
      },
    ],
  }
);

export default Configuration
// module.exports = Configuration;
