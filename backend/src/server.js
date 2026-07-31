import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import { connectDB } from "./config/db.js";
import helmet from "helmet";
import path from "path";
import { fileURLToPath } from "url";

// Cette portion remplace __dirname en ESM :
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import authRoutes from "./routes/authRoutes.js";
import pvGisRoutes from "./routes/pvGisRoutes.js";
import cellPvManagementRoutes from "./routes/cellPVManagementRoutes.js";
import onduleurManagementRoutes from "./routes/onduleurManagementRoutes.js";
import regulateurManagementRoutes from "./routes/regulateurManagementRoutes.js";
import batterieManagementRoutes from "./routes/batterieManagementRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import configurationRoutes from "./routes/configurationRoutes.js";
import dimensionRoutes from "./routes/dimensionRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import GeneratePdfRoutes from "./routes/pdfRoutes.js";

// Load environment variables
dotenv.config();

//initialize express app
const app = express();
app.use(cookieParser());

// Activate security headers
app.use(helmet());

// Enable CORS
app.use(
  cors({
    origin: [
      process.env.CLIENT_URL,
      "https://interestuarine-overclement-ileen.ngrok-free.dev"
    ],
    // origin: true,
    credentials: true,
    // methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  })
);

// Uploads routes - Définies avant les routes de projet car les projets peuvent dépendre des uploads
app.use("/api/uploads", uploadRoutes);

// Middleware pour parser le JSON et les données de formulaire
app.use(express.json({ limit: "50mb"}));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Connect to the database
connectDB();

app.get("/", (req, res) => {
  res.status(404).send("Sorry, cant find that");
});

// Define routes

// rendre le dossier "uploads" accessible publiquement
app.use(
  "/uploads",
  express.static(path.join(__dirname, "../"), {
    setHeaders: (res, path, stat) => {
      // Autorise l’accès cross-origin pour les images
      res.set("Cross-Origin-Resource-Policy", "cross-origin");
    },
  })
);

// Auth routes
app.use("/api/auth", authRoutes);

// PVGIS API routes
app.use("/api/pvgis", pvGisRoutes);

// Cell PV routes
app.use("/api/cell-pv", cellPvManagementRoutes);

// Batterie routes
app.use("/api/batterie", batterieManagementRoutes);

// Onduleur routes
app.use("/api/onduleur", onduleurManagementRoutes);

// Regulateur routes
app.use("/api/regulateur", regulateurManagementRoutes);

// Projet routes
app.use("/api/project", projectRoutes);

// Configuration routes
app.use("/api/configuration", configurationRoutes);

// Dimensionnement routes
app.use("/api/dimensionning", dimensionRoutes);

// Admin routes
app.use("/api/admin", adminRoutes);

// pdf routes
app.use("/api/pdf", GeneratePdfRoutes);

const PORT = process.env.SERVER_PORT || 5000;
// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

export default app;
