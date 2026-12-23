import { describe, expect, it } from "vitest";
import { consolePreviewEnabled, evaluateRelay, toggleCable, connected, renderScale, type Cable } from "./relayGame";
const basic: Cable[] = [["source", "relay"], ["relay", "beacon"]];
const gated: Cable[] = [["source", "gate"], ["gate", "relay"], ["relay", "beacon"]];
const resilient: Cable[] = [...gated, ["gate", "backup"], ["backup", "beacon"]];
describe("private relay missions", () => {
  it("keeps public and main preview hosts disabled even with the switch", () => {
    for (const host of ["aiblty.com", "aibltycode.lovable.app", "id-preview--abc.lovable.app"]) expect(consolePreviewEnabled(host, "?console=1", "on")).toBe(false);
    expect(consolePreviewEnabled("localhost", "")).toBe(false);
    expect(consolePreviewEnabled("id-preview-1--abc.lovable.app", "?console=1")).toBe(true);
    expect(consolePreviewEnabled("localhost", "", "on")).toBe(true);
  });
  it("requires the forwarding route in level one", () => {
    expect(evaluateRelay(0, basic).won).toBe(true);
    expect(evaluateRelay(0, [["source", "beacon"]]).won).toBe(false);
    expect(evaluateRelay(0, []).why).toContain("no complete path");
  });
  it("keeps archive isolated and gate on the route", () => {
    expect(evaluateRelay(1, gated).won).toBe(true);
    expect(evaluateRelay(1, basic).why).toContain("bypasses Access gate");
    expect(evaluateRelay(1, [["source", "archive"], ["archive", "beacon"]]).why).toContain("private storage");
    expect(evaluateRelay(1, [["source", "gate"], ["gate", "beacon"]]).won).toBe(false);
  });
  it("demands both independent branches and a real relay outage test", () => {
    expect(evaluateRelay(2, gated).why).toContain("Outage test failed");
    expect(evaluateRelay(2, [["source", "gate"], ["gate", "backup"], ["backup", "beacon"]]).won).toBe(false);
    expect(evaluateRelay(2, resilient).won).toBe(true);
    expect(evaluateRelay(2, [["source", "gate"], ["gate", "beacon"]]).won).toBe(false);
    expect(connected(resilient, "source", "beacon", "relay")).toBe(true);
    expect(connected(resilient, "source", "beacon", "gate")).toBe(false);
  });
  it("removes cables in either direction and refuses self links", () => {
    expect(toggleCable(basic, "beacon", "relay")).toEqual([["source", "relay"]]);
    expect(toggleCable([], "source", "source")).toEqual([]);
    expect(toggleCable([], "source", "relay")).toEqual([["source", "relay"]]);
  });
  it("enforces cable limits and invalid devices", () => {
    expect(evaluateRelay(2, [...resilient, ["source", "beacon"]]).why).toContain("Too many cables");
    expect(evaluateRelay(0, [["source", "unknown"]]).won).toBe(false);
  });
  it("caps phone and desktop pixel resolution and supports economy", () => {
    expect(renderScale(360, 3, "auto")).toBe(1.25);
    expect(renderScale(1280, 2, "auto")).toBe(1.5);
    expect(renderScale(360, 3, "economy")).toBe(1);
  });
});