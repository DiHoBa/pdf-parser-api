import fs from "fs";
import bodyParser from "body-parser";
import express from "express";
import fetch from "node-fetch";

let pdfParse; // wird erst bei Bedarf geladen
async function ensurePdfParse() {
  if (!pdfParse) {
    const mod = await import("pdf-parse/lib/pdf-parse.js"); // nur Parser, ohne Demo-Datei
    pdfParse = mod.default || mod;
  }
}

const app = express();
app.use(express.json());

// POST /parse-pdf mit { "url": "https://..." }
app.post("/parse-pdf", async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) {
      return res.status(400).json({ error: "Keine URL angegeben" });
    }

    // PDF von der angegebenen URL laden
    const r = await fetch(url);
    if (!r.ok) {
      return res.status(400).json({ error: "PDF konnte nicht geladen werden" });
    }
    const buf = await r.arrayBuffer();

    // pdf-parse laden
    await ensurePdfParse();

    // Text auslesen
    const data = await pdfParse(Buffer.from(buf));
    res.json({ text: data.text, info: data.info });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Fehler beim PDF-Parsing" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server läuft auf Port ${PORT}`));
