export interface Holder {
  address: string;
  owner?: string;
  amount: number;
  pct: number;
  funder?: string | null;
  [key: string]: unknown;
}

export interface Cluster {
  funder: string;
  members: Holder[];
  totalPct: number;
  [key: string]: unknown;
}

export interface MapTokenOptions {
  top?: number;
  links?: boolean;
  depth?: number;
  groupBusy?: boolean;
  onProgress?: (msg: string) => void;
}

export declare function fetchHolders(mint: string, top?: number): Promise<{ holders: Holder[]; token: unknown; supply: number; [key: string]: unknown }>;
export declare function funderFromTransaction(tx: unknown, owner: string): string | null;
export declare function traceFunders(holders: Holder[], onProgress?: (msg: string) => void, options?: { pages?: number }): Promise<{ busyFunders?: Set<string>; [key: string]: unknown }>;
export declare function buildClusters(holders: Holder[], busyFunders?: Set<string>, options?: { includeBusy?: boolean }): Cluster[];
export declare function sharedBusyFunders(holders: Holder[], busyFunders: Set<string>): unknown[];
export declare function summarize(holders: Holder[], clusters: Cluster[]): Record<string, unknown>;
export declare function renderHtml(data: Record<string, unknown>): string;
export declare function mapToken(mint: string, options?: MapTokenOptions): Promise<Record<string, unknown>>;
export declare function isAddress(value: string): boolean;
export declare function short(address: string): string;
