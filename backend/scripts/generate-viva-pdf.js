const fs = require("fs");
const path = require("path");
const PDFDocument = require("pdfkit");

const inputPath = path.join(__dirname, "..", "..", "docs", "BuildCraft_Viva_Guide.md");
const outputPath = path.join(__dirname, "..", "..", "docs", "BuildCraft_Viva_Guide.pdf");

function ensureInput() {
  if (!fs.existsSync(inputPath)) {
    throw new Error(`Input file not found: ${inputPath}`);
  }
}

function addPageNumbers(doc) {
  const range = doc.bufferedPageRange();
  for (let i = 0; i < range.count; i += 1) {
    doc.switchToPage(i);
    doc.font("Helvetica");
    doc.fontSize(9);
    doc.fillColor("#6b7280");
    doc.text(`Page ${i + 1} of ${range.count}`, 50, 805, {
      width: doc.page.width - 100,
      align: "center",
    });
  }
}

function renderMarkdown(doc, markdownText) {
  const lines = markdownText.split(/\r?\n/);
  let inCodeBlock = false;

  doc.fillColor("#111827");
  doc.font("Helvetica");
  doc.fontSize(11);

  const writeHeading = (text, level) => {
    if (level === 1) {
      doc.moveDown(0.2);
      doc.font("Helvetica-Bold").fontSize(22).fillColor("#0f172a");
      doc.text(text, { align: "left" });
      doc.moveDown(0.4);
      doc.fillColor("#111827");
      return;
    }

    if (level === 2) {
      doc.moveDown(0.35);
      doc.font("Helvetica-Bold").fontSize(15).fillColor("#1f2937");
      doc.text(text, { align: "left" });
      doc.moveDown(0.2);
      doc.fillColor("#111827");
      return;
    }

    doc.moveDown(0.2);
    doc.font("Helvetica-Bold").fontSize(12).fillColor("#334155");
    doc.text(text, { align: "left" });
    doc.moveDown(0.1);
    doc.fillColor("#111827");
  };

  const writeParagraph = (text) => {
    doc.font("Helvetica");
    doc.fontSize(11);
    doc.fillColor("#111827");
    doc.text(text, {
      align: "left",
      lineGap: 2,
    });
  };

  const writeBullet = (text) => {
    doc.font("Helvetica");
    doc.fontSize(11);
    doc.fillColor("#111827");
    doc.text(`- ${text}`, {
      indent: 14,
      lineGap: 2,
    });
  };

  const writeCodeLine = (text) => {
    doc.font("Courier");
    doc.fontSize(9.4);
    doc.fillColor("#0b3b2d");
    doc.text(text, {
      indent: 10,
      lineGap: 1.8,
    });
  };

  lines.forEach((rawLine) => {
    const line = rawLine.replace(/\t/g, "  ");

    if (line.startsWith("```")) {
      inCodeBlock = !inCodeBlock;
      doc.moveDown(0.1);
      return;
    }

    if (inCodeBlock) {
      writeCodeLine(line || " ");
      return;
    }

    if (line.trim() === "---") {
      const y = doc.y + 3;
      doc.moveTo(50, y).lineTo(doc.page.width - 50, y).strokeColor("#d1d5db").lineWidth(1).stroke();
      doc.moveDown(0.8);
      return;
    }

    if (line.startsWith("# ")) {
      writeHeading(line.slice(2).trim(), 1);
      return;
    }

    if (line.startsWith("## ")) {
      writeHeading(line.slice(3).trim(), 2);
      return;
    }

    if (line.startsWith("### ")) {
      writeHeading(line.slice(4).trim(), 3);
      return;
    }

    if (line.startsWith("- ")) {
      writeBullet(line.slice(2).trim());
      return;
    }

    if (line.trim() === "") {
      doc.moveDown(0.35);
      return;
    }

    writeParagraph(line);
  });
}

function generate() {
  ensureInput();
  const markdownText = fs.readFileSync(inputPath, "utf8");

  const doc = new PDFDocument({
    size: "A4",
    margin: 50,
    autoFirstPage: true,
    bufferPages: true,
  });

  const outputStream = fs.createWriteStream(outputPath);
  doc.pipe(outputStream);

  renderMarkdown(doc, markdownText);
  addPageNumbers(doc);

  doc.end();

  outputStream.on("finish", () => {
    console.log(`PDF generated: ${outputPath}`);
  });
}

generate();
