import { describe, expect, it } from "vite-plus/test";
import { travelBetween } from "./travel";

describe("travelBetween", () => {
  it.each([
    ["/", "/profile", "x", 1],
    ["/profile", "/", "x", -1],
    ["/login", "/create-account", "x", 1],
    ["/create-account", "/login", "x", -1],
    ["/", "/preview", "y", 1],
    ["/preview", "/profile", "y", -1],
    ["/profile", "/login", "y", 1],
    ["/preview", "/create-account", "y", 1],
    ["/create-account", "/preview", "y", -1],
  ])("%s to %s moves along %s by %i", (from, to, axis, sign) => {
    expect(travelBetween(from, to)).toEqual({ axis, sign });
  });

  it("reads an address the same with or without its last slash", () => {
    expect(travelBetween("/profile/", "/")).toEqual({ axis: "x", sign: -1 });
    expect(travelBetween("/profile/", "/profile")).toBeNull();
  });

  it.each([
    ["/", "/"],
    ["/u/ben-wright-4f2k", "/"],
    ["/", "/nowhere"],
  ])("%s to %s holds still", (from, to) => {
    expect(travelBetween(from, to)).toBeNull();
  });
});
