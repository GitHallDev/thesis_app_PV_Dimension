import nodemailer from "nodemailer";
import fs from "fs";

import path from "path";
import { fileURLToPath } from "url";

// Cette portion remplace __dirname en ESM :
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || "smtp.gmail.com", // Serveur SMTP
  port: process.env.EMAIL_PORT || 587, // Port SMTP (465 = SSL/TLS)
  secure: false, // true pour port 465, false pour STARTTLS (587)
  auth: {
    user: process.env.EMAIL_USER, // Nom d’utilisateur
    pass: process.env.EMAIL_PASS, // Mot de passe
  },
});

// Fonction pour envoyer le lien
export const sendResetEmail = async (email, link) => {
  // Lire le contenu du template HTML
  const templatePath = path.join(__dirname, "mailTemplate.html");
  let htmlTemplate = fs.readFileSync(templatePath, "utf-8");

  // Remplacer les variables dynamiques
  htmlTemplate = htmlTemplate
    .replace("{{resetLink}}", link)
    .replace("{{year}}", new Date().getFullYear());

  await transporter.sendMail({
    from: `Solar Dimension <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Réinitialisation de mot de passe",
    html: htmlTemplate,
  });
};
