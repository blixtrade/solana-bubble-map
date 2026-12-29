import { pad, short } from "./core.js";

export const HOLDER_WIDTH = 24;

export function holderCell(h) {
  const label = h.label || short(h.owner, 5);
  return h.insider ? pad(label, HOLDER_WIDTH - 2).trimEnd() + " *" : label;
}
