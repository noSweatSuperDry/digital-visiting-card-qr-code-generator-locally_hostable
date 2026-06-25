import QRCode from "qrcode";

export function getPublicAppUrl() {
  return (
    process.env.PUBLIC_APP_URL ||
    process.env.NEXTAUTH_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, "");
}

export function getCardUrl(slug: string) {
  return `${getPublicAppUrl()}/card/${slug}`;
}

export async function createQrPngDataUrl(slug: string) {
  return QRCode.toDataURL(getCardUrl(slug), {
    errorCorrectionLevel: "M",
    margin: 2,
    width: 1024
  });
}

export async function createQrSvg(slug: string) {
  return QRCode.toString(getCardUrl(slug), {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 2,
    width: 1024
  });
}
