import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const User = sequelize.define(
  "User",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4, // génère automatiquement l’UUID
      primaryKey: true,
    },
    nom: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    prenom: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    entreprise: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    type: {
      type: DataTypes.ENUM("utilisateur", "admin"),
      allowNull: false,
      defaultValue: "utilisateur",
      unique: true,
      validate: {
        isUniqueAdmin: async function (value) {
          if (value === "admin") {
            const existingAdmin = await User.findOne({
              where: { type: "admin" },
            });
            if (existingAdmin) {
              throw new Error("Un administrateur existe déjà.");
            }
          }
        },
      },
    },
    statut: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    timestamps: true,
    updatedAt: false,
    tableName: "User",
  }
);

export default User;