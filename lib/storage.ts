const DEFAULT_UPLOAD_MAX_BYTES = 2 * 1024 * 1024;

export const allowedImageTypes = ["image/jpeg", "image/png", "image/webp"];

export function getUploadMaxBytes() {
  const configured = Number(process.env.UPLOAD_MAX_BYTES);

  return Number.isFinite(configured) && configured > 0
    ? configured
    : DEFAULT_UPLOAD_MAX_BYTES;
}

export function validateUploadFile(file: File) {
  if (!allowedImageTypes.includes(file.type)) {
    return "Only JPEG, PNG, and WebP images are allowed.";
  }

  if (file.size > getUploadMaxBytes()) {
    return `Image must be smaller than ${Math.round(
      getUploadMaxBytes() / 1024 / 1024
    )} MB.`;
  }

  return null;
}
