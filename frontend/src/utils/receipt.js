const NAVY = [15, 37, 71];
const ORANGE = [242, 106, 33];
const MUTED = [100, 116, 139];

function money(amount) {
  return "Rs. " + new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 }).format(Number(amount) || 0);
}

function safeDate(value) {
  if (!value) return "-";
  const date = new Date(value.length === 10 ? value + "T00:00:00" : value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-PK", { day: "2-digit", month: "short", year: "numeric" });
}

export async function downloadBookingReceipt(booking, customerEmail = "") {
  const { default: jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ format: "a4", unit: "mm" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const margin = 18;
  const right = pageWidth - margin;

  pdf.setFillColor(...NAVY);
  pdf.rect(0, 0, pageWidth, 47, "F");
  pdf.setFillColor(...ORANGE);
  pdf.rect(0, 47, pageWidth, 2, "F");
  pdf.setTextColor(255, 255, 255);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(21);
  pdf.text("HomeEase", margin, 20);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.text("HOME SERVICE BOOKING", margin, 28);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(17);
  pdf.text("BOOKING RECEIPT", right, 21, { align: "right" });
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.text("Reference: " + (booking.ref || "-"), right, 29, { align: "right" });

  let y = 63;
  pdf.setTextColor(...MUTED);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.text("ISSUED", margin, y);
  pdf.text("BOOKING STATUS", right, y, { align: "right" });
  y += 7;
  pdf.setTextColor(...NAVY);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(11);
  pdf.text(safeDate(booking.createdAt || new Date().toISOString()), margin, y);
  pdf.text(booking.status || "Pending", right, y, { align: "right" });

  y += 16;
  pdf.setDrawColor(226, 232, 240);
  pdf.line(margin, y, right, y);
  y += 11;
  pdf.setTextColor(...NAVY);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(12);
  pdf.text("CUSTOMER", margin, y);
  pdf.text("SERVICE APPOINTMENT", 108, y);
  y += 8;
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  pdf.text(pdf.splitTextToSize(booking.customerName || "-", 75), margin, y);
  pdf.text("Date: " + safeDate(booking.date), 108, y);
  y += 6;
  pdf.setTextColor(...MUTED);
  if (customerEmail) {
    pdf.text(pdf.splitTextToSize(customerEmail, 78), margin, y);
    y += 6;
  }
  pdf.setTextColor(...NAVY);
  pdf.text("Phone: " + (booking.phone || "-"), margin, y);
  pdf.text("City: " + (booking.city || "-"), 108, y);
  y += 6;
  pdf.setTextColor(...MUTED);
  pdf.text(pdf.splitTextToSize("Address: " + (booking.address || "-"), 78), margin, y);

  y = Math.max(y + 17, 133);
  pdf.setFillColor(248, 250, 252);
  pdf.roundedRect(margin, y, pageWidth - margin * 2, 13, 2, 2, "F");
  pdf.setTextColor(...MUTED);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(8);
  pdf.text("SERVICE", margin + 4, y + 8);
  pdf.text("QTY", 132, y + 8, { align: "center" });
  pdf.text("UNIT PRICE", 158, y + 8, { align: "right" });
  pdf.text("AMOUNT", right - 4, y + 8, { align: "right" });
  y += 20;
  pdf.setTextColor(...NAVY);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(10);
  const serviceLines = pdf.splitTextToSize(booking.serviceName || "Home service", 82);
  pdf.text(serviceLines, margin + 4, y);
  pdf.setFont("helvetica", "normal");
  pdf.text("1", 132, y, { align: "center" });
  pdf.text(money(booking.price), 158, y, { align: "right" });
  pdf.setFont("helvetica", "bold");
  pdf.text(money(booking.price), right - 4, y, { align: "right" });

  y += Math.max(serviceLines.length * 5, 12);
  pdf.setDrawColor(226, 232, 240);
  pdf.line(margin, y, right, y);
  y += 10;
  pdf.setTextColor(...MUTED);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.text("Subtotal", 130, y, { align: "right" });
  pdf.text(money(booking.price), right - 4, y, { align: "right" });
  y += 7;
  pdf.text("Taxes and additional charges", 130, y, { align: "right" });
  pdf.text("Not included", right - 4, y, { align: "right" });
  y += 10;
  pdf.setFillColor(...NAVY);
  pdf.roundedRect(108, y - 5, right - 108, 15, 2, 2, "F");
  pdf.setTextColor(255, 255, 255);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(11);
  pdf.text("EST. TOTAL", 114, y + 4);
  pdf.text(money(booking.price), right - 5, y + 4, { align: "right" });

  y += 28;
  pdf.setFillColor(255, 247, 237);
  pdf.roundedRect(margin, y, pageWidth - margin * 2, 23, 2, 2, "F");
  pdf.setTextColor(...NAVY);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(9);
  pdf.text("PAYMENT", margin + 5, y + 8);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.text("Not paid - payment is due after the service is completed.", margin + 5, y + 15);

  y += 34;
  pdf.setTextColor(...MUTED);
  pdf.setFontSize(8);
  pdf.text("This receipt confirms your booking and estimated service amount; it is not a tax invoice or proof of payment.", margin, y);
  pdf.text("Any additional work or charges should be agreed before the service is performed.", margin, y + 5);
  pdf.text("HomeEase | support@homeease.pk | +92 42 111 466 332", margin, y + 12);
  pdf.text("Thank you for choosing HomeEase.", margin, y + 20);

  pdf.save("HomeEase-Receipt-" + (booking.ref || "booking") + ".pdf");
}
