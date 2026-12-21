export {
  fetchHolders,
  funderFromTransaction,
  traceFunders,
  buildClusters,
  sharedBusyFunders,
  summarize,
} from "./lib/holders.js";
export { renderHtml } from "./lib/render.js";
export { isAddress, short } from "./lib/core.js";
import { fetchHolders, traceFunders, buildClusters, sharedBusyFunders, summarize } from "./lib/holders.js";
import { renderHtml } from "./lib/render.js";

/** Fetch top holders, optionally trace shared funders, build clusters, and return summary + HTML. */
export async function mapToken(mint, { top = 20, links = true, depth = 2, groupBusy = false, onProgress } = {}) {
  const { holders, token, supply } = await fetchHolders(mint, top);
  let busyFunders = new Set();
  if (links) {
    const traced = await traceFunders(holders, onProgress || (() => {}), { pages: depth });
    if (traced?.busyFunders) busyFunders = traced.busyFunders;
  }
  const clusters = buildClusters(holders, busyFunders, { includeBusy: groupBusy });
  const busy = sharedBusyFunders(holders, busyFunders);
  const summary = summarize(holders, clusters);
  const html = renderHtml({ mint, token, supply, holders, clusters, summary, busy });
  return { mint, token, supply, holders, clusters, busy, summary, html };
}
