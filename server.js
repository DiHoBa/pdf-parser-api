import express from "express";
import pdf from "pdf-parse";
import fetch from "node-fetch";
import bodyParser from "body-parser";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.raw({ type: "application/pdf", limit: "50mb" }));
app.use(bodyParser.json({ limit: "50mb" }));

// Status-Check
app.get("/", (req, res) => {
  res.json({ ok: true, service: "pdf-parser", status: "up" });
});

// PDF-Parsing Endpoint
app.post("/parse-pdf", async (req, res) => {
  try {
    let pdfBuffer;

    // Direkt PDF im Body
    if (req.is("application/pdf")) {
      pdfBuffer = req.body;
    }
    // PDF per URL in JSON
    else if (req.body?.url) {
      const r = await fetch(req.body.url);
      if (!r.ok) throw new Error("PDF download failed");
      pdfBuffer = await r.arrayBuffer();
    }

    if (!pdfBuffer) {
      return res.status(400).json({ ok: false, error: "No PDF provided" });
    }

    const data = await pdf(Buffer.from(pdfBuffer));
    res.json({ ok: true, text: data.text, info: data.info });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`PDF Parser API running on port ${PORT}`);
});
