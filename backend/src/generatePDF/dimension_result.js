import puppeteer from "puppeteer";
import Project from "../models/project.js";

export const generatePdfFromHtml = async (req, res) => {
  try {

    const {projectId}=req.params;
    const { html } = req.body;


    const project = await Project.findByPk(projectId)

     if (!project) {
      return res.status(404).json({ error: "Projet non trouvé" });
    }

    const browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const page = await browser.newPage();

    // 🔹 Injecte le HTML reçu
    await page.setContent(html, {
      waitUntil: "networkidle0",
    });

    await page.waitForSelector(".recharts-wrapper", { timeout: 5000 });
    // await page.waitForTimeout(2000);

    // 🔹 Ajoute une feuille de style globale pour harmoniser le rendu
   await page.addStyleTag({
  content: `
    /* ------------------------------- */
    /*     STYLE GLOBAL DU RAPPORT     */
    /* ------------------------------- */

    body {
      font-family: 'Inter', Arial, sans-serif;
      color: #1e293b;
      background: #fff;
      margin: 0;
      -webkit-print-color-adjust: exact !important;
    }

    /* Supprimer toutes les bordures/ombres globales */
    * {
      box-shadow: none !important;
      border: none !important;
      background-image: none !important;
    }

    /* ------------------------------- */
    /*     TITRES ET SECTIONS          */
    /* ------------------------------- */
    h1, h2, h3 {
      color: #0f172a;
      border-bottom: 2px solid #1e293b !important;
      padding-bottom: 4px;
      margin-bottom: 12px;
      page-break-after: avoid;
    }

    /* Espacement entre sections */
    section, .section {
      margin-bottom: 20px;
      page-break-inside: avoid;
    }

    /* ------------------------------- */
    /*     TABLEAUX                   */
    /* ------------------------------- */
    table {
      width: 100%;
      border-collapse: collapse !important;
      margin: 10px 0;
      page-break-inside: avoid;
    }

    th, td {
      border: 1px solid #e2e8f0 !important;
      padding: 8px;
      text-align: left;
    }

    th {
      background-color: #f1f5f9 !important;
      font-weight: 600;
      color: #0f172a;
    }

    /* ------------------------------- */
    /*     GRAPHIQUES & IMAGES        */
    /* ------------------------------- */
    img, canvas, .recharts-wrapper {
      display: block;
      margin: 0 auto 16px auto;
      max-width: 100%;
      height: auto;
      page-break-inside: avoid;
      border: none !important;
      box-shadow: none !important;
    }

    /* ------------------------------- */
    /*     CONTRÔLE DE PAGE            */
    /* ------------------------------- */
    .avoid-page-break {
      page-break-inside: avoid;
      break-inside: avoid;
    }

    .page-break {
      page-break-before: always;
    }

    /* ------------------------------- */
    /*     BOUTONS, CARTES, ETC.      */
    /* ------------------------------- */
    button, .btn, .card, .shadow, .box, .container {
      border: none !important;
      box-shadow: none !important;
      background: transparent !important;
    }
  `,
});


console.log("PROFIL URL: ",`http://localhost:5000/uploads/${project.profil_url}`)
    // 🔹 En-tête et pied de page HTML personnalisés
    const today = new Date().toLocaleDateString("fr-FR");
    const headerHtml = `
      <div style="font-size:10px; color:#555; text-align:center; width:100%; border-bottom:1px solid #ddd; padding:4px 0;">
        Rapport de dimensionnement photovoltaïque — Généré le ${today}
      </div>
    `;
        // <img src="http://localhost:5000/uploads/${project.profil_url}" width="14" style="vertical-align:middle; margin-right:6px;">
    const footerHtml = `
      <div style="font-size:9px; color:#555; text-align:center; width:100%; border-top:1px solid #ddd; padding:4px 0;">
        Page <span class="pageNumber"></span> / <span class="totalPages"></span>
      </div>
    `;

    // 🔹 Génération du PDF final
    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: headerHtml,
      footerTemplate: footerHtml,
      margin: {
        top: "60px",
        bottom: "60px",
        left: "15mm",
        right: "15mm",
      },
    });

    await browser.close();

    // 🔹 Envoi du PDF au frontend
    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="rapport-dimensionnement.pdf"`,
      "Content-Length": pdfBuffer.length,
    });

    res.send(pdfBuffer);
  } catch (error) {
    console.error("Erreur génération PDF:", error);
    res.status(500).json({
      error: "Erreur génération PDF",
      detail: error.message,
    });
  }
};
