import { vi } from "vite-plus/test";

export const STORED_PHOTO = "data:image/jpeg;base64,cGhvdG8=";

export function stubPhotos() {
  const drawImage = vi.fn();
  const decode = vi.fn();
  const decodeAs = (size: { width: number; height: number }) =>
    decode.mockResolvedValue({ ...size, close: vi.fn() });

  vi.stubGlobal("createImageBitmap", decode);
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    drawImage,
    fillRect: vi.fn(),
  } as unknown as null);
  vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue(
    STORED_PHOTO,
  );
  decodeAs({ width: 400, height: 400 });

  return { decodeAs, drawImage };
}
