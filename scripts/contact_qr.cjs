// Draws public/contact-qr.svg: a QR code that adds Gilbert's contact card when scanned.
// Run: node scripts/contact_qr.cjs   (uses the QR encoder bundled with npm's qrcode-terminal)
const fs = require("fs");
const path = require("path");
const QR = process.env.QR_LIB || "/opt/node22/lib/node_modules/npm/node_modules/qrcode-terminal/vendor/QRCode";
const QRCode = require(path.join(QR, "index.js"));
const ECL = require(path.join(QR, "QRErrorCorrectLevel.js"));
// The QR carries the essentials only (fewer modules = easier to scan); the .vcf download has everything.
const vcf = fs.readFileSync(path.join(__dirname, "../public/gilbert-muhire.vcf"), "utf8")
  .split("\r\n").filter((l) => !/^(NOTE|URL;TYPE=GitHub|ADR)/.test(l)).join("\r\n");
const qr = new QRCode(-1, ECL.M);
qr.addData(vcf);
qr.make();
const n = qr.getModuleCount(), pad = 4, size = n + pad * 2;
let d = "";
for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += "M" + (c + pad) + " " + (r + pad) + "h1v1h-1z";
const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size + " " + size + '" shape-rendering="crispEdges"><title>Scan to save Gilbert Muhire\'s contact</title><rect width="100%" height="100%" fill="#fff"/><path fill="#111" d="' + d + '"/></svg>\n';
fs.writeFileSync(path.join(__dirname, "../public/contact-qr.svg"), svg);
console.log("contact-qr.svg", n + "x" + n, svg.length, "bytes");
