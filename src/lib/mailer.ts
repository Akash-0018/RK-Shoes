import fs from "node:fs";
import path from "node:path";
import nodemailer from "nodemailer";
import { Order } from "@/types/catalog";

function escapeHtml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatOrderDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Kolkata",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function buildOrderSlipHtml(order: Order, hasLogoCid: boolean): string {
  const formattedDate = formatOrderDate(order.createdAt);

  const rowsHtml = order.items
    .map((item, idx) => {
      const sizeBreakdown = Object.entries(item.sizeQuantities || {})
        .filter(([, qty]) => qty > 0)
        .map(([sz, qty]) => `UK ${escapeHtml(sz)}: <strong>${qty}</strong>`)
        .join(" &bull; ");

      const rowBg = idx % 2 === 1 ? "#fafafa" : "#ffffff";

      return `
        <tr style="background-color:${rowBg};">
          <td style="padding:10px 8px;border-bottom:1px solid #e4e4e7;text-align:center;font-weight:700;color:#141414;font-size:13px;">
            ${idx + 1}
          </td>
          <td style="padding:10px 8px;border-bottom:1px solid #e4e4e7;font-weight:700;color:#D3122A;font-size:12px;white-space:nowrap;">
            ${escapeHtml(item.sku)}
          </td>
          <td style="padding:10px 8px;border-bottom:1px solid #e4e4e7;color:#141414;font-size:13px;">
            <div style="font-weight:700;">${escapeHtml(item.name)}</div>
            <div style="font-size:11px;color:#71717a;margin-top:2px;">${escapeHtml(item.brand)}</div>
          </td>
          <td style="padding:10px 8px;border-bottom:1px solid #e4e4e7;color:#3f3f46;font-size:12px;">
            ${escapeHtml(item.selectedColor)}
          </td>
          <td style="padding:10px 8px;border-bottom:1px solid #e4e4e7;text-align:right;color:#141414;font-size:13px;">
            <div style="font-weight:800;">${item.totalPairs} Pairs</div>
            ${
              sizeBreakdown
                ? `<div style="font-size:11px;color:#52525b;margin-top:2px;">${sizeBreakdown}</div>`
                : ""
            }
          </td>
        </tr>
      `;
    })
    .join("");

  const logoBlock = hasLogoCid
    ? `<img src="cid:rkshoeslogo" alt="RK Shoes" width="46" height="46" style="display:block;width:46px;height:46px;object-fit:contain;background:#ffffff;border-radius:9999px;padding:4px;" />`
    : `<div style="width:44px;height:44px;border-radius:9999px;background:#ffffff;color:#D3122A;font-weight:800;font-size:16px;line-height:44px;text-align:center;">RK</div>`;

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head><meta charset="UTF-8" /></head>
    <body style="margin:0;padding:20px;background-color:#f4f4f5;font-family:'Segoe UI',Arial,sans-serif;color:#141414;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:680px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e4e4e7;">
        <!-- Red Branded Header -->
        <tr>
          <td style="background-color:#D3122A;padding:20px 24px;color:#ffffff;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
              <tr>
                <td style="vertical-align:middle;width:58px;">
                  ${logoBlock}
                </td>
                <td style="vertical-align:middle;padding-left:10px;">
                  <div style="font-size:20px;font-weight:800;letter-spacing:-0.3px;color:#ffffff;">
                    RK SHOE COMPANY
                  </div>
                  <div style="font-size:11px;color:#ffe4e6;margin-top:2px;">
                    17/56/1, Shop No 1, Yedlavari Street, Nellore &bull; Ph: 08614056044, 8247431170
                  </div>
                </td>
                <td style="vertical-align:middle;text-align:right;">
                  <span style="display:inline-block;background:#ffffff;color:#D3122A;font-size:11px;font-weight:800;padding:5px 10px;border-radius:9999px;text-transform:uppercase;">
                    Order Slip
                  </span>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Order & Client Details -->
        <tr>
          <td style="padding:20px 24px 12px 24px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#fff1f2;border:1px solid #fecdd3;border-radius:12px;padding:14px 16px;">
              <tr>
                <td style="width:50%;vertical-align:top;padding:4px 8px;">
                  <div style="font-size:11px;font-weight:700;color:#D3122A;text-transform:uppercase;">Order Reference</div>
                  <div style="font-size:16px;font-weight:800;color:#141414;margin-top:2px;">#${escapeHtml(order.id)}</div>
                  <div style="font-size:12px;color:#52525b;margin-top:6px;">
                    <strong>Date:</strong> ${escapeHtml(formattedDate)}
                  </div>
                </td>
                <td style="width:50%;vertical-align:top;padding:4px 8px;">
                  <div style="font-size:11px;font-weight:700;color:#D3122A;text-transform:uppercase;">Client Details</div>
                  <div style="font-size:14px;font-weight:800;color:#141414;margin-top:2px;">${escapeHtml(order.shopName)}</div>
                  <div style="font-size:12px;color:#3f3f46;margin-top:3px;">
                    <strong>Contact:</strong> ${escapeHtml(order.phone)}
                  </div>
                  <div style="font-size:12px;color:#3f3f46;margin-top:2px;">
                    <strong>City:</strong> ${escapeHtml(order.city)} &bull; ${escapeHtml(order.email)}
                  </div>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Items Table -->
        <tr>
          <td style="padding:8px 24px 20px 24px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e4e4e7;border-radius:10px;overflow:hidden;border-collapse:collapse;">
              <thead>
                <tr style="background-color:#141414;color:#ffffff;">
                  <th style="padding:10px 8px;text-align:center;font-size:11px;text-transform:uppercase;width:44px;">S.No</th>
                  <th style="padding:10px 8px;text-align:left;font-size:11px;text-transform:uppercase;">SKU ID</th>
                  <th style="padding:10px 8px;text-align:left;font-size:11px;text-transform:uppercase;">Item Name</th>
                  <th style="padding:10px 8px;text-align:left;font-size:11px;text-transform:uppercase;">Colour</th>
                  <th style="padding:10px 8px;text-align:right;font-size:11px;text-transform:uppercase;">Count</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHtml}
              </tbody>
              <tfoot>
                <tr style="background-color:#fff1f2;">
                  <td colspan="4" style="padding:12px 10px;text-align:right;font-weight:800;font-size:13px;color:#141414;">
                    Total Order Count
                  </td>
                  <td style="padding:12px 10px;text-align:right;font-weight:800;font-size:15px;color:#D3122A;">
                    ${order.totalPairs} Pairs
                  </td>
                </tr>
              </tfoot>
            </table>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#fafafa;border-top:1px solid #e4e4e7;padding:14px 24px;text-align:center;font-size:11px;color:#71717a;">
            Thank you for ordering with <strong style="color:#141414;">RK Shoe Company</strong> (Walkaroo &bull; VKC &bull; Paragon).<br />
            For dispatch assistance, call <strong>08614056044 / 8247431170</strong> or email <strong>rkshoecompanynlr.01@gmail.com</strong>.
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
}

function buildOrderSlipText(order: Order): string {
  const lines = order.items.map((item, idx) => {
    const sizes = Object.entries(item.sizeQuantities || {})
      .filter(([, q]) => q > 0)
      .map(([sz, q]) => `UK ${sz}: ${q}`)
      .join(", ");
    return `${idx + 1}. [${item.sku}] ${item.name} | Colour: ${item.selectedColor} | Count: ${item.totalPairs} Pairs (${sizes})`;
  });

  return [
    `RK SHOE COMPANY — ORDER SLIP #${order.id}`,
    `Date: ${formatOrderDate(order.createdAt)}`,
    `Client: ${order.shopName} (${order.city})`,
    `Contact: ${order.phone} | Email: ${order.email}`,
    `----------------------------------------`,
    ...lines,
    `----------------------------------------`,
    `Total Count: ${order.totalPairs} Pairs`,
  ].join("\n");
}

export async function sendOrderEmails(order: Order): Promise<boolean> {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || "465");
  const user = (process.env.SMTP_USER || "").trim();
  const pass = (process.env.SMTP_PASS || "").replace(/\s+/g, "");
  const receiver = (process.env.ORDER_RECEIVER_EMAIL || user).trim();

  if (!user || !pass) {
    console.warn("SMTP_USER or SMTP_PASS is missing; skipping order emails.");
    return false;
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  const logoPath = path.join(
    process.cwd(),
    "public",
    "images",
    "rk-shoes-logo.png"
  );
  const hasLogo = fs.existsSync(logoPath);

  const html = buildOrderSlipHtml(order, hasLogo);
  const text = buildOrderSlipText(order);

  const attachments = hasLogo
    ? [
        {
          filename: "rk-shoes-logo.png",
          path: logoPath,
          cid: "rkshoeslogo",
        },
      ]
    : [];

  // 1. Send to Client Dispatch Desk
  const dispatchPromise = transporter.sendMail({
    from: `"RK Shoes Order Desk" <${user}>`,
    to: receiver,
    replyTo: order.email,
    subject: `New Order #${order.id} — ${order.shopName} (${order.totalPairs} Pairs)`,
    text,
    html,
    attachments,
  });

  // 2. Send Confirmation Copy to Customer
  const customerPromise =
    order.email && order.email.toLowerCase() !== receiver.toLowerCase()
      ? transporter.sendMail({
          from: `"RK Shoe Company" <${user}>`,
          to: order.email,
          subject: `Order Confirmation #${order.id} — RK Shoe Company`,
          text,
          html,
          attachments,
        })
      : Promise.resolve();

  await Promise.all([dispatchPromise, customerPromise]);
  return true;
}
