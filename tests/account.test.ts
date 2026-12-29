import { beforeEach, describe, expect, it, vi } from "vitest";
import { emptyProgress } from "@/lib/progress/model";
import progress from "../netlify/functions/progress";

const mocks = vi.hoisted(() => ({ user: vi.fn(), set: vi.fn(), read: vi.fn() }));
vi.mock("@netlify/identity", async (original) => ({ ...await original<typeof import("@netlify/identity")>(), getUser: mocks.user }));
vi.mock("@netlify/blobs", () => ({ getStore: () => ({ setJSON: mocks.set, getWithMetadata: mocks.read }) }));
const origin = "https://example.org";
function request(body?: unknown, driver = "me", from = origin) {
  return progress(new Request(origin + "/.netlify/functions/progress", { method: body ? "PUT" : "GET", headers: { "Content-Type": "application/json", "X-Driver": driver, Origin: from }, body: body ? JSON.stringify(body) : undefined }));
}

describe("per-driver saves", () => {
  beforeEach(() => { vi.clearAllMocks(); mocks.user.mockResolvedValue({ id: "me" }); });
  it("does not read a guest or another user's save", async () => {
    expect((await request(undefined, "someone_else")).status).toBe(401);
    mocks.user.mockResolvedValue(null);
    expect((await request()).status).toBe(401);
    expect(mocks.read).not.toHaveBeenCalled();
  });
  it("does not accept cross-origin writes or broken progress", async () => {
    expect((await request({}, "me", "https://other.example.org")).status).toBe(403);
    expect((await request({ data: {}, version: null })).status).toBe(422);
    expect(mocks.set).not.toHaveBeenCalled();
  });
  it("never stores the printed name, raw notes or a client-selected key", async () => {
    mocks.set.mockResolvedValue({ modified: true, etag: "v1" });
    const response = await request({ data: { ...emptyProgress(), driverName: "test", notes: "not data" }, version: null, key: "other" });
    expect(response.status).toBe(200);
    expect(mocks.set).toHaveBeenCalledWith("me", expect.objectContaining({ driverName: "" }), { onlyIfNew: true });
    expect(mocks.set.mock.calls[0][1]).not.toHaveProperty("notes");
  });
  it("refuses to overwrite newer progress", async () => {
    mocks.set.mockResolvedValue({ modified: false });
    expect((await request({ data: emptyProgress(), version: "old" })).status).toBe(409);
    expect(mocks.set).toHaveBeenCalledWith("me", expect.anything(), { onlyIfMatch: "old" });
  });
  it("loads the user's version and never caches progress publicly", async () => {
    mocks.read.mockResolvedValue({ data: emptyProgress(), etag: "v2" });
    const r = await request();
    expect(mocks.read).toHaveBeenCalledWith("me", { type: "json" });
    expect((await r.json()).version).toBe("v2");
    expect(r.headers.get("Cache-Control")).toContain("no-store");
  });
});
