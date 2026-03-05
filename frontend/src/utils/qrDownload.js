import jsPDF from "jspdf";

/**
 * Draws a styled QR card on a canvas and returns the data URL.
 * Used for both PNG download and PDF generation.
 */
function drawQRCard(canvas, qrDataUrl, name, qrCode, { width = 480, height = 640 } = {}) {
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  // Background gradient
  ctx.fillStyle = "#0a0f1a";
  ctx.fillRect(0, 0, width, height);

  // Subtle border glow
  ctx.strokeStyle = "#22d3ee";
  ctx.lineWidth = 2;
  ctx.shadowColor = "#22d3ee";
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.roundRect(8, 8, width - 16, height - 16, 16);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Header bar
  ctx.fillStyle = "rgba(34, 211, 238, 0.08)";
  ctx.beginPath();
  ctx.roundRect(20, 20, width - 40, 56, 12);
  ctx.fill();

  // Brand name
  ctx.font = "bold 22px 'Segoe UI', Arial, sans-serif";
  ctx.fillStyle = "#22d3ee";
  ctx.textAlign = "center";
  ctx.fillText("IRONFORGE GYM", width / 2, 55);

  // QR code white background
  const qrSize = 260;
  const qrX = (width - qrSize - 40) / 2;
  const qrY = 100;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(qrX, qrY, qrSize + 40, qrSize + 40, 16);
  ctx.fill();

  // Draw QR image
  const qrImg = new Image();
  qrImg.src = qrDataUrl;
  ctx.drawImage(qrImg, qrX + 20, qrY + 20, qrSize, qrSize);

  // Member name
  const nameY = qrY + qrSize + 80;
  ctx.font = "bold 26px 'Segoe UI', Arial, sans-serif";
  ctx.fillStyle = "#f1f5f9";
  ctx.textAlign = "center";
  ctx.fillText(name.toUpperCase(), width / 2, nameY);

  // QR code text
  ctx.font = "600 13px 'Courier New', monospace";
  ctx.fillStyle = "#22d3ee";
  ctx.fillText(qrCode, width / 2, nameY + 30);

  // Divider line
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(60, nameY + 50);
  ctx.lineTo(width - 60, nameY + 50);
  ctx.stroke();

  // Footer
  ctx.font = "600 11px 'Segoe UI', Arial, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.fillText("SCAN AT GYM ENTRANCE FOR CHECK-IN", width / 2, nameY + 75);

  // Timestamp
  ctx.font = "500 10px 'Segoe UI', Arial, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.2)";
  ctx.fillText(`Generated: ${new Date().toLocaleDateString()}`, width / 2, height - 24);

  return canvas.toDataURL("image/png", 1.0);
}

/**
 * Gets the QR code data URL from a QRCodeCanvas rendered element.
 */
function getQRCanvasDataUrl(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return null;
  const qrCanvas = container.querySelector("canvas");
  if (!qrCanvas) return null;
  return qrCanvas.toDataURL("image/png");
}

/**
 * Downloads the QR code as a styled PNG image (gallery-friendly).
 */
export function downloadQRAsPNG(containerId, name, qrCode) {
  const qrDataUrl = getQRCanvasDataUrl(containerId);
  if (!qrDataUrl) return false;

  const offscreen = document.createElement("canvas");
  const cardDataUrl = drawQRCard(offscreen, qrDataUrl, name, qrCode);

  const a = document.createElement("a");
  a.href = cardDataUrl;
  a.download = `IronForge-QR-${name.replace(/\s+/g, "-")}.png`;
  a.click();
  return true;
}

/**
 * Downloads the QR code as a PDF document.
 */
export function downloadQRAsPDF(containerId, name, qrCode) {
  const qrDataUrl = getQRCanvasDataUrl(containerId);
  if (!qrDataUrl) return false;

  const offscreen = document.createElement("canvas");
  const cardDataUrl = drawQRCard(offscreen, qrDataUrl, name, qrCode, { width: 480, height: 640 });

  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = pdf.internal.pageSize.getWidth();
  const imgW = 100;
  const imgH = (640 / 480) * imgW;
  const x = (pageW - imgW) / 2;

  // Title
  pdf.setFontSize(20);
  pdf.setFont("helvetica", "bold");
  pdf.text("IRONFORGE GYM", pageW / 2, 25, { align: "center" });

  pdf.setFontSize(12);
  pdf.setFont("helvetica", "normal");
  pdf.text("Member QR Code Card", pageW / 2, 33, { align: "center" });

  // QR Card image
  pdf.addImage(cardDataUrl, "PNG", x, 42, imgW, imgH);

  // Details below
  const detailY = 42 + imgH + 12;
  pdf.setFontSize(11);
  pdf.setFont("helvetica", "bold");
  pdf.text("Name:", 40, detailY);
  pdf.setFont("helvetica", "normal");
  pdf.text(name, 60, detailY);

  pdf.setFont("helvetica", "bold");
  pdf.text("QR Code:", 40, detailY + 8);
  pdf.setFont("helvetica", "normal");
  pdf.text(qrCode, 68, detailY + 8);

  pdf.setFont("helvetica", "bold");
  pdf.text("Date:", 40, detailY + 16);
  pdf.setFont("helvetica", "normal");
  pdf.text(new Date().toLocaleDateString(), 58, detailY + 16);

  // Footer
  pdf.setFontSize(9);
  pdf.setTextColor(150);
  pdf.text("Present this QR code at the gym entrance for check-in", pageW / 2, detailY + 30, { align: "center" });

  pdf.save(`IronForge-QR-${name.replace(/\s+/g, "-")}.pdf`);
  return true;
}

/**
 * Downloads QR from an SVG element (for QRCodeSVG).
 * Converts SVG to canvas first, then generates styled card.
 */
export function downloadQRFromSVG(svgContainerId, name, qrCode, format = "png") {
  const container = document.getElementById(svgContainerId);
  if (!container) return Promise.resolve(false);
  const svg = container.querySelector("svg");
  if (!svg) return Promise.resolve(false);

  return new Promise((resolve) => {
    const svgData = new XMLSerializer().serializeToString(svg);
    const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const tempCanvas = document.createElement("canvas");
      tempCanvas.width = 300;
      tempCanvas.height = 300;
      const tCtx = tempCanvas.getContext("2d");
      tCtx.fillStyle = "#ffffff";
      tCtx.fillRect(0, 0, 300, 300);
      tCtx.drawImage(img, 0, 0, 300, 300);
      URL.revokeObjectURL(url);

      const qrDataUrl = tempCanvas.toDataURL("image/png");
      const offscreen = document.createElement("canvas");
      const cardDataUrl = drawQRCard(offscreen, qrDataUrl, name, qrCode);

      if (format === "pdf") {
        const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
        const pageW = pdf.internal.pageSize.getWidth();
        const imgW = 100;
        const imgH = (640 / 480) * imgW;
        const x = (pageW - imgW) / 2;
        pdf.setFontSize(20);
        pdf.setFont("helvetica", "bold");
        pdf.text("IRONFORGE GYM", pageW / 2, 25, { align: "center" });
        pdf.setFontSize(12);
        pdf.setFont("helvetica", "normal");
        pdf.text("Member QR Code Card", pageW / 2, 33, { align: "center" });
        pdf.addImage(cardDataUrl, "PNG", x, 42, imgW, imgH);
        const detailY = 42 + imgH + 12;
        pdf.setFontSize(11);
        pdf.setFont("helvetica", "bold");
        pdf.text("Name:", 40, detailY);
        pdf.setFont("helvetica", "normal");
        pdf.text(name, 60, detailY);
        pdf.setFont("helvetica", "bold");
        pdf.text("QR Code:", 40, detailY + 8);
        pdf.setFont("helvetica", "normal");
        pdf.text(qrCode, 68, detailY + 8);
        pdf.setFontSize(9);
        pdf.setTextColor(150);
        pdf.text("Present this QR code at the gym entrance for check-in", pageW / 2, detailY + 24, { align: "center" });
        pdf.save(`IronForge-QR-${name.replace(/\s+/g, "-")}.pdf`);
      } else {
        const a = document.createElement("a");
        a.href = cardDataUrl;
        a.download = `IronForge-QR-${name.replace(/\s+/g, "-")}.png`;
        a.click();
      }
      resolve(true);
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(false); };
    img.src = url;
  });
}
