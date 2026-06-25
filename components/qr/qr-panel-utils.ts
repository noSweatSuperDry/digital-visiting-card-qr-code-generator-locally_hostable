export function canDownloadQrAsset(existingAsset: string, isGenerating: boolean) {
  return Boolean(existingAsset) || !isGenerating;
}

export function getQrPrimaryActionLabel(hasPng: boolean) {
  return hasPng ? "Regenerate" : "Generate";
}
