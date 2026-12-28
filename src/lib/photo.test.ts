import { stubPhotos } from "@/test/photos";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { centreSquare, MAX_PHOTO_SIDE, readPhoto } from "./photo";

const png = new File(["photo"], "ben.png", { type: "image/png" });
let decodeAs: ReturnType<typeof stubPhotos>["decodeAs"];
let drawImage: ReturnType<typeof stubPhotos>["drawImage"];

beforeEach(() => {
  ({ decodeAs, drawImage } = stubPhotos());
});

describe("centreSquare", () => {
  it.each([
    ["a wide", { width: 900, height: 600 }, { x: 150, y: 0, side: 600 }],
    ["a tall", { width: 385, height: 480 }, { x: 0, y: 47.5, side: 385 }],
    ["a square", { width: 200, height: 200 }, { x: 0, y: 0, side: 200 }],
  ])("cuts the middle out of %s photo", (_, size, square) => {
    expect(centreSquare(size)).toEqual(square);
  });
});

describe("readPhoto", () => {
  it.each(["image/svg+xml", "image/webp", "image/gif", "application/pdf", ""])(
    "turns down %j before opening it",
    async (type) => {
      const { photo, problem } = await readPhoto(new File([], "x", { type }));

      expect(photo).toBeUndefined();
      expect(problem).toMatch(/PNG or JPG/);
      expect(createImageBitmap).not.toHaveBeenCalled();
    },
  );

  it("says so when the file does not open as an image", async () => {
    vi.mocked(createImageBitmap).mockRejectedValue(new Error("broken"));

    expect((await readPhoto(png)).problem).toMatch(/couldn’t open/);
  });

  it.each([
    [MAX_PHOTO_SIDE + 1, 10],
    [10, MAX_PHOTO_SIDE + 1],
  ])("turns down %ix%i and names its size", async (width, height) => {
    decodeAs({ width, height });

    const { problem } = await readPhoto(png);

    expect(problem).toContain(`${width}x${height}px`);
    expect(drawImage).not.toHaveBeenCalled();
  });

  it("shrinks the middle of the largest photo allowed", async () => {
    decodeAs({ width: MAX_PHOTO_SIDE, height: 800 });

    const { photo, problem } = await readPhoto(png);

    expect(problem).toBeUndefined();
    expect(photo).toMatch(/^data:image\/jpeg/);
    expect(drawImage.mock.calls[0].slice(1)).toEqual([
      112, 0, 800, 800, 0, 0, 384, 384,
    ]);
  });

  it("never enlarges a small photo", async () => {
    decodeAs({ width: 100, height: 120 });

    await readPhoto(png);

    expect(drawImage.mock.calls[0].slice(1)).toEqual([
      0, 10, 100, 100, 0, 0, 100, 100,
    ]);
  });
});
