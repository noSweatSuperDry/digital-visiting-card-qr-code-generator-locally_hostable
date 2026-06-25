import { describe, expect, it } from "vitest";
import {
  canDownloadQrAsset,
  getQrPrimaryActionLabel
} from "@/components/qr/qr-panel-utils";

describe("QR panel utilities", () => {
  it("allows download buttons to trigger generation when no asset exists", () => {
    expect(canDownloadQrAsset("", false)).toBe(true);
  });

  it("disables download generation while QR generation is already running", () => {
    expect(canDownloadQrAsset("", true)).toBe(false);
  });

  it("allows downloading an existing asset", () => {
    expect(canDownloadQrAsset("data:image/png;base64,abc", true)).toBe(true);
  });

  it("labels the primary QR action based on existing PNG state", () => {
    expect(getQrPrimaryActionLabel(false)).toBe("Generate");
    expect(getQrPrimaryActionLabel(true)).toBe("Regenerate");
  });
});
