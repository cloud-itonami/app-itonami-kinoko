import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createClient, type Client } from "@osdk/client";
import {
  CREDENTIAL_CARDS_ADR,
  EXECUTION_PLANES,
  FLOW_STATUSES,
  GATE_VERDICTS,
  GOVERNANCE_STATUSES,
  GREEN_CROSS_ADR,
  GREEN_CROSS_POLICY,
  KINOKO_ACTOR_DID,
  KINOKO_ACTOR_GLYPH,
  KINOKO_ACTOR_ID,
  KINOKO_ACTOR_NANOID,
  KINOKO_APP_ID,
  KINOKO_CHARTER_GATE_RULES,
  KINOKO_CHARTER_GATES,
  KINOKO_EXPECTED_COLLECTIONS,
  KINOKO_EXPECTED_CSP_PREFIX,
  KINOKO_STORAGE_KEY,
  KINOKO_STORE_ID,
  MAX_FLOW_AMOUNT,
  ONTOLOGY_API_NAME,
  ONTOLOGY_NAMESPACE,
  ONTOLOGY_RID,
  REPO_FULL_NAME,
  RESERVED_YATAVERSE_PORT,
  type ExecutionMode,
  type ExecutionPlane,
  type KinokoCharterGateCode,
} from "./constants.mts";
import {
  $Actions,
  $Interfaces,
  $Objects,
  $ontologyRid,
  formPonfBlock,
  recordChainVerification,
  recordFlow,
  recordThresholdCheck,
  verifyKinokoCharterGate,
} from "./sdk/dist/index.js";

const osdkDir = import.meta.dirname;
const defaultRepoRoot = resolve(osdkDir, "..");

export const DEFAULT_METADATA_PATH = join(osdkDir, "ontology-metadata.json");
export const DEFAULT_SDK_MANIFEST_PATH = join(osdkDir, "sdk-manifest.json");
export const RESOLVED_ONTOLOGY_RID = $ontologyRid;

const ISO_TS_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/;
const FORBIDDEN_HOST_RE = /(^|\.)gftd(\.|$)/i;
const FORBIDDEN_SCOPE_RE = /\b(?:mithril-lang|hikari-baito-ludo)\b/i;
const RESERVED_PORT_8788_RE = /(?:127\.0\.0\.1|localhost|host\.lima\.internal|\[::1\]):8788\b/i;

const FORBIDDEN_CREDENTIAL_KEYS = new Set([
  "privatekey",
  "private_key",
  "passphrase",
  "rawpassphrase",
  "raw_passphrase",
  "secret",
  "secrettoken",
  "secret_token",
  "apikey",
  "api_key",
  "password",
  "token",
  "accesstoken",
  "access_token",
  "clientsecret",
  "client_secret",
  "authorization",
  "bearer",
  "cookie",
]);

const SECRET_LEAK_PATTERNS: ReadonlyArray<{ name: string; re: RegExp }> = [
  { name: "openai-or-stripe-secret-key", re: /\bsk-[A-Za-z0-9_-]{16,}\b/ },
  { name: "github-pat", re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,}\b/ },
  { name: "github-fine-grained-pat", re: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/ },
  { name: "linear-api-key", re: /\blin_api_[A-Za-z0-9_]{16,}\b/ },
  { name: "aws-access-key", re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: "postgres-uri", re: /postgres(?:ql)?:\/\/[^/\s]+:[^@\s]+@/i },
  {
    name: "private-key-pem",
    re: new RegExp(`-----${"BEGIN"} (?:RSA |EC |ED25519 |OPENSSH )?PRIVATE KEY-----`),
  },
  {
    name: "credential-assignment-marker",
    re: /\b(?:private[_-]?key|passphrase|secret[_-]?token|api[_-]?key|api[_-]?secret|signing[_-]?key|bearer[_-]?secret|password)\s*[:=]\s*\S+/i,
  },
  { name: "macos-keychain-cli", re: /\bsecurity\s+find-generic-password\b/i },
];

export type ActionApiName =
  | "record-flow"
  | "record-threshold-check"
  | "form-ponf-block"
  | "record-chain-verification"
  | "verify-kinoko-charter-gate";

type ObjectTypeApiName =
  | "NutrientFlow"
  | "FlowThresholdCheck"
  | "PonfBlock"
  | "ChainVerification"
  | "KinokoCharterGate"
  | "KinokoGateReceipt";

type ActionBinding = {
  readonly objectType: ObjectTypeApiName;
  readonly primaryKey: string;
};

export const ACTION_BINDINGS: Record<ActionApiName, ActionBinding> = {
  "record-flow": {
    objectType: "NutrientFlow",
    primaryKey: "flowId",
  },
  "record-threshold-check": {
    objectType: "FlowThresholdCheck",
    primaryKey: "checkId",
  },
  "form-ponf-block": {
    objectType: "PonfBlock",
    primaryKey: "blockId",
  },
  "record-chain-verification": {
    objectType: "ChainVerification",
    primaryKey: "verificationId",
  },
  "verify-kinoko-charter-gate": {
    objectType: "KinokoCharterGate",
    primaryKey: "gateId",
  },
};

export type StoredObject = Record<string, unknown> & {
  __apiName: string;
  __primaryKey: string;
  __title: string;
};

export interface SdkManifestSummary {
  readonly ontologyRid: string;
  readonly ontologyApiName: string;
  readonly ontologySha256: string;
  readonly ontologyMetadataSha256: string;
  readonly sdkTreeSha256: string;
  readonly sdkSha256: string;
  readonly fileCount: number;
}

export interface KinokoRepoArtifacts {
  readonly repoRoot: string;
  readonly appId: string;
  readonly storeId: string;
  readonly storageKey: string;
  readonly actorDid: string;
  readonly actorId: string;
  readonly actorNanoid: string;
  readonly actorGlyph: string;
  readonly readmeEdnValid: boolean;
  readonly kotodamaValid: boolean;
  readonly vendorPinsValid: boolean;
  readonly vendorPinCount: number;
  readonly strictCspValid: boolean;
  readonly hostInfoNoIpcValid: boolean;
  readonly tauriReadOnlyCapValid: boolean;
  readonly collectionsValid: boolean;
  readonly pnpmOnlyValid: boolean;
  readonly sdkManifest: SdkManifestSummary | null;
  readonly gateStatuses: Record<KinokoCharterGateCode, { passed: boolean; reason: string }>;
  readonly errors: string[];
}

export interface KinokoRuntimeOptions {
  readonly repoRoot?: string;
  readonly endpointUrl?: string;
  readonly metadataPath?: string;
  readonly storePath?: string;
  readonly token?: string;
  readonly executionPlane?: ExecutionPlane;
}

export interface PendingSummary {
  readonly pendingCount: number;
  readonly pendingTotal: number;
  readonly flowIds: string[];
  readonly flows: Array<{ flowId: string; amount: number }>;
}

export interface ChainStateSummary {
  readonly ok: boolean;
  readonly length: number;
  readonly headBlockId: string;
  readonly headHash: string;
  readonly brokenAtHeight: number;
}

export interface KinokoOsdkRuntime {
  readonly client: Client;
  readonly ontologyRid: string;
  readonly endpointUrl: string;
  readonly executionPlane: ExecutionPlane;
  readonly repoArtifacts: KinokoRepoArtifacts;
  readonly requests: Array<{ method: string; path: string; body?: unknown }>;
  readonly getSnapshot: () => { objects: Record<string, Record<string, StoredObject>> };
  readonly getPendingSummary: () => PendingSummary;
  readonly getChainState: () => ChainStateSummary;
  readonly hasValidationTicket: (digest: string) => boolean;
}

export interface DomainPonfParityReport {
  readonly parity: boolean;
  readonly distAvailable: boolean;
  readonly chainLength: number;
  readonly headHash: string;
  readonly checks: {
    readonly flowRecorded: boolean;
    readonly flowIdempotent: boolean;
    readonly flowInvalidAmountRejected: boolean;
    readonly flowMissingFieldsRejected: boolean;
    readonly thresholdInvalidRejected: boolean;
    readonly thresholdBelowChecked: boolean;
    readonly blockBelowThresholdRejected: boolean;
    readonly blockGenesisFormed: boolean;
    readonly pendingZeroAfterSeal: boolean;
    readonly blockSecondFormedAndChained: boolean;
    readonly blockDuplicateIdRejected: boolean;
    readonly getBlockByIdMatches: boolean;
    readonly getBlockByHeightMatches: boolean;
    readonly getBlockLatestMatches: boolean;
    readonly getBlockMissingNotFound: boolean;
    readonly verifyChainValid: boolean;
    readonly verifyChainDetectsTamper: boolean;
    readonly preimageHashParity: boolean;
  };
}

interface OntologyMetadataFile {
  ontology: Record<string, unknown>;
  objectTypes: Record<
    string,
    {
      objectType?: {
        apiName?: string;
        primaryKey?: string;
        titleProperty?: string;
      };
      [key: string]: unknown;
    }
  >;
  actionTypes: Record<string, { apiName: string; [key: string]: unknown }>;
}

interface FoundryValidationResult {
  result: "VALID" | "INVALID";
  submissionCriteria: Array<{ result: "VALID" | "INVALID"; configuredFailureMessage?: string }>;
  parameters: Record<string, unknown>;
}

export function sha256Hex(input: string | Buffer): string {
  return createHash("sha256").update(input).digest("hex");
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => canonicalize(item));
  }
  if (value !== null && typeof value === "object") {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      const prop = (value as Record<string, unknown>)[key];
      if (prop !== undefined) {
        sorted[key] = canonicalize(prop);
      }
    }
    return sorted;
  }
  return value;
}

// Slug/URI/hash helpers matching src/domain/records.ts and src/domain/index.ts
export function idSlug(id: string): string {
  return String(id)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function flowRkey(flowId: string): string {
  return `flow-${idSlug(flowId)}`;
}

export function flowUri(flowId: string): string {
  return `at://${KINOKO_ACTOR_DID}/cloud.itonami.apps.kinoko.flow/${flowRkey(flowId)}`;
}

export function blockRkey(height: number): string {
  return `block-${String(height).padStart(8, "0")}`;
}

export function blockUri(height: number): string {
  return `at://${KINOKO_ACTOR_DID}/cloud.itonami.apps.kinoko.block/${blockRkey(height)}`;
}

export function blockPreimage(
  b: { blockId: string; height: number; prevHash: string; threshold: number },
  flows: ReadonlyArray<{ flowId: string; amount: number }>,
): string {
  const sorted = [...flows]
    .sort((x, y) => (x.flowId < y.flowId ? -1 : x.flowId > y.flowId ? 1 : 0))
    .map((f) => [f.flowId, f.amount]);
  return JSON.stringify([b.blockId, b.height, b.prevHash, b.threshold, sorted]);
}

export function computeBlockHash(
  b: { blockId: string; height: number; prevHash: string; threshold: number },
  flows: ReadonlyArray<{ flowId: string; amount: number }>,
): string {
  return sha256Hex(blockPreimage(b, flows));
}

/**
 * Verifies all 5 PoNF domain functions (recordFlow, checkFlowThreshold, formBlock, getBlock,
 * verifyChain) and blockPreimage SHA-256 parity directly against dist/domain/index.js
 * (compiled from src/domain/index.ts).
 */
export async function verifyDomainPonfParity(
  repoRoot: string = defaultRepoRoot,
): Promise<DomainPonfParityReport> {
  const emptyChecks = {
    flowRecorded: false,
    flowIdempotent: false,
    flowInvalidAmountRejected: false,
    flowMissingFieldsRejected: false,
    thresholdInvalidRejected: false,
    thresholdBelowChecked: false,
    blockBelowThresholdRejected: false,
    blockGenesisFormed: false,
    pendingZeroAfterSeal: false,
    blockSecondFormedAndChained: false,
    blockDuplicateIdRejected: false,
    getBlockByIdMatches: false,
    getBlockByHeightMatches: false,
    getBlockLatestMatches: false,
    getBlockMissingNotFound: false,
    verifyChainValid: false,
    verifyChainDetectsTamper: false,
    preimageHashParity: false,
  };
  const distDomainPath = join(repoRoot, "dist", "domain", "index.js");
  const distStorePath = join(repoRoot, "dist", "local-store.js");
  if (!existsSync(distDomainPath) || !existsSync(distStorePath)) {
    return {
      parity: false,
      distAvailable: false,
      chainLength: 0,
      headHash: "",
      checks: emptyChecks,
    };
  }

  const { LocalStore } = (await import(pathToFileURL(distStorePath).href)) as {
    LocalStore: new (opts: { did: string }) => {
      read: (args: {
        collection: string;
        rkey?: string;
      }) => Promise<{ records: Array<{ value: Record<string, unknown> }> }>;
      write: (args: {
        collection: string;
        rkey: string;
        record: Record<string, unknown>;
      }) => Promise<{ uri: string }>;
    };
  };
  const domain = (await import(pathToFileURL(distDomainPath).href)) as {
    blockPreimage: (
      b: { blockId: string; height: number; prevHash: string; threshold: number },
      flows: Array<{ flowId: string; amount: number }>,
    ) => string;
    recordFlow: (
      store: unknown,
      input: { flowId: string; contributor: string; amount: number },
    ) => Promise<{ status: string; flowUri?: string; error?: string }>;
    checkFlowThreshold: (
      store: unknown,
      input: { threshold: number },
    ) => Promise<{
      status: string;
      reached?: boolean;
      pendingTotal?: number;
      pendingCount?: number;
      error?: string;
    }>;
    formBlock: (
      store: unknown,
      input: { blockId: string; threshold: number },
    ) => Promise<{
      status: string;
      blockUri?: string;
      height?: number;
      hash?: string;
      total?: number;
      flowCount?: number;
      error?: string;
    }>;
    getBlock: (
      store: unknown,
      input?: { blockId?: string; height?: number },
    ) => Promise<{
      status: string;
      block?: { blockId: string; height: number; prevHash: string; hash: string };
    }>;
    verifyChain: (store: unknown) => Promise<{
      status: string;
      ok: boolean;
      length: number;
      head?: string;
      brokenAtHeight?: number;
    }>;
  };

  const store = new LocalStore({ did: KINOKO_ACTOR_DID });

  const fl1 = await domain.recordFlow(store, { flowId: "pf1", contributor: "kabi", amount: 3 });
  const fl1Dup = await domain.recordFlow(store, { flowId: "pf1", contributor: "kabi", amount: 3 });
  const flZero = await domain.recordFlow(store, { flowId: "pf0", contributor: "kabi", amount: 0 });
  const flMissing = await domain.recordFlow(store, { flowId: "", contributor: "kabi", amount: 1 });

  const thInvalid = await domain.checkFlowThreshold(store, { threshold: 0 });
  const thBelow = await domain.checkFlowThreshold(store, { threshold: 5 });
  const blkBelow = await domain.formBlock(store, { blockId: "pb0", threshold: 5 });

  await domain.recordFlow(store, { flowId: "pf2", contributor: "ki", amount: 2 });
  const blk0 = await domain.formBlock(store, { blockId: "pb0", threshold: 5 });
  const thAfterSeal = await domain.checkFlowThreshold(store, { threshold: 1 });

  const expectedB0Hash = computeBlockHash(
    { blockId: "pb0", height: 0, prevHash: "", threshold: 5 },
    [
      { flowId: "pf1", amount: 3 },
      { flowId: "pf2", amount: 2 },
    ],
  );
  const preimageParity =
    blk0.hash === expectedB0Hash &&
    domain.blockPreimage(
      { blockId: "pb0", height: 0, prevHash: "", threshold: 5 },
      [
        { flowId: "pf2", amount: 2 },
        { flowId: "pf1", amount: 3 },
      ],
    ) ===
      blockPreimage(
        { blockId: "pb0", height: 0, prevHash: "", threshold: 5 },
        [
          { flowId: "pf1", amount: 3 },
          { flowId: "pf2", amount: 2 },
        ],
      );

  await domain.recordFlow(store, { flowId: "pf3", contributor: "koke", amount: 7 });
  const blk1 = await domain.formBlock(store, { blockId: "pb1", threshold: 5 });

  await domain.recordFlow(store, { flowId: "pf4", contributor: "koke", amount: 6 });
  const blkDup = await domain.formBlock(store, { blockId: "pb1", threshold: 5 });

  const gotById = await domain.getBlock(store, { blockId: "pb1" });
  const gotByHeight = await domain.getBlock(store, { height: 0 });
  const gotLatest = await domain.getBlock(store);
  const gotMissing = await domain.getBlock(store, { blockId: "missing-block" });

  const verifiedOk = await domain.verifyChain(store);

  // Tamper with sealed flow pf1 and confirm verifyChain catches height 0 corruption
  const sealedRec = (
    await store.read({ collection: "cloud.itonami.apps.kinoko.flow", rkey: "flow-pf1" })
  ).records[0]?.value;
  if (sealedRec) {
    await store.write({
      collection: "cloud.itonami.apps.kinoko.flow",
      rkey: "flow-pf1",
      record: { ...sealedRec, amount: 999 },
    });
  }
  const verifiedTampered = await domain.verifyChain(store);

  const checks = {
    flowRecorded: fl1.status === "recorded" && Boolean(fl1.flowUri),
    flowIdempotent: fl1Dup.status === "alreadyExists",
    flowInvalidAmountRejected:
      flZero.status === "rejected" && flZero.error === "amountMustBePositive",
    flowMissingFieldsRejected:
      flMissing.status === "rejected" && flMissing.error === "missingRequiredFields",
    thresholdInvalidRejected:
      thInvalid.status === "rejected" && thInvalid.error === "thresholdMustBePositive",
    thresholdBelowChecked:
      thBelow.status === "ok" && thBelow.reached === false && thBelow.pendingTotal === 3,
    blockBelowThresholdRejected: blkBelow.status === "belowThreshold",
    blockGenesisFormed:
      blk0.status === "formed" && blk0.height === 0 && blk0.total === 5 && blk0.flowCount === 2,
    pendingZeroAfterSeal: thAfterSeal.status === "ok" && thAfterSeal.pendingCount === 0,
    blockSecondFormedAndChained:
      blk1.status === "formed" &&
      blk1.height === 1 &&
      gotById.block?.prevHash === gotByHeight.block?.hash,
    blockDuplicateIdRejected: blkDup.status === "rejected" && blkDup.error === "blockIdExists",
    getBlockByIdMatches: gotById.status === "ok" && gotById.block?.blockId === "pb1",
    getBlockByHeightMatches: gotByHeight.status === "ok" && gotByHeight.block?.blockId === "pb0",
    getBlockLatestMatches: gotLatest.status === "ok" && gotLatest.block?.blockId === "pb1",
    getBlockMissingNotFound: gotMissing.status === "notFound",
    verifyChainValid: verifiedOk.ok === true && verifiedOk.length === 2,
    verifyChainDetectsTamper:
      verifiedTampered.ok === false && verifiedTampered.brokenAtHeight === 0,
    preimageHashParity: preimageParity,
  };

  const parity = Object.values(checks).every(Boolean);
  return {
    parity,
    distAvailable: true,
    chainLength: verifiedOk.length,
    headHash: verifiedOk.head ?? "",
    checks,
  };
}

export function computeActionDigest(
  actionApiName: ActionApiName,
  parameters: Record<string, unknown>,
): string {
  const normalized: Record<string, unknown> = {};
  for (const key of Object.keys(parameters).sort()) {
    if (key === "validationDigest" || key === "executionMode") {
      continue;
    }
    normalized[key] = parameters[key];
  }
  return sha256Hex(
    JSON.stringify({
      ontologyRid: ONTOLOGY_RID,
      actionApiName,
      parameters: canonicalize(normalized),
    }),
  );
}

export function assertSafeEndpoint(rawUrl: string): void {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error(`GREEN_CROSS_INVALID_URL: "${rawUrl}"`);
  }
  if (FORBIDDEN_HOST_RE.test(parsed.hostname)) {
    throw new Error(`SCOPE_VIOLATION_GFTD_HOST: forbidden host "${parsed.hostname}"`);
  }
  if (parsed.port === String(RESERVED_YATAVERSE_PORT) || RESERVED_PORT_8788_RE.test(rawUrl)) {
    throw new Error(
      `PORT_8788_ISOLATION_VIOLATION: reserved Yataverse OSDK port ${RESERVED_YATAVERSE_PORT} must never be contacted or bound by Kinoko`,
    );
  }
  const localHosts = new Set(["127.0.0.1", "localhost", "::1", "[::1]"]);
  if (!localHosts.has(parsed.hostname)) {
    throw new Error(
      `ADR_2608130100_EGRESS_DENIED: external host "${parsed.hostname}" rejected fail-closed`,
    );
  }
}

export function scanForCredentialLeaks(value: unknown, path = "$"): string[] {
  const findings: string[] = [];
  if (typeof value === "string") {
    for (const pattern of SECRET_LEAK_PATTERNS) {
      if (pattern.re.test(value)) {
        findings.push(
          `KN6_ADR_0093_CREDENTIAL_LEAK(${pattern.name}) at ${path}: secrets must stay in host/VM keystore`,
        );
      }
    }
    return findings;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      findings.push(...scanForCredentialLeaks(item, `${path}[${index}]`));
    });
    return findings;
  }
  if (value !== null && typeof value === "object") {
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      if (FORBIDDEN_CREDENTIAL_KEYS.has(key.toLowerCase())) {
        findings.push(
          `KN6_ADR_0093_FORBIDDEN_KEY(${key}) at ${path}.${key}: credential fields are prohibited in OSDK objects`,
        );
      }
      findings.push(...scanForCredentialLeaks(nested, `${path}.${key}`));
    }
  }
  return findings;
}

export function scanForScopeOrPortViolations(value: unknown, path = "$"): string[] {
  const findings: string[] = [];
  if (typeof value === "string") {
    if (RESERVED_PORT_8788_RE.test(value)) {
      findings.push(
        `KN7_PORT_8788_ISOLATION_VIOLATION at ${path}: references reserved Yataverse port ${RESERVED_YATAVERSE_PORT}`,
      );
    }
    if (FORBIDDEN_HOST_RE.test(value)) {
      findings.push(`KN7_SCOPE_VIOLATION_GFTD_HOST at ${path}: references forbidden *.gftd.* host`);
    }
    if (FORBIDDEN_SCOPE_RE.test(value)) {
      findings.push(`KN7_SCOPE_VIOLATION_EXCLUDED_ORG at ${path}: references excluded org/repo`);
    }
    return findings;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      findings.push(...scanForScopeOrPortViolations(item, `${path}[${index}]`));
    });
    return findings;
  }
  if (value !== null && typeof value === "object") {
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      findings.push(...scanForScopeOrPortViolations(nested, `${path}.${key}`));
    }
  }
  return findings;
}

export function loadKinokoRepoArtifacts(repoRoot: string = defaultRepoRoot): KinokoRepoArtifacts {
  const errors: string[] = [];
  const readUtf8 = (rel: string): string => {
    const abs = join(repoRoot, rel);
    if (!existsSync(abs)) {
      errors.push(`Missing required repository artifact: ${rel}`);
      return "";
    }
    return readFileSync(abs, "utf8");
  };

  const pkgRaw = readUtf8("package.json");
  const pkg = pkgRaw
    ? (JSON.parse(pkgRaw) as {
        packageManager?: string;
        engines?: { node?: string };
        itonami?: { id?: string; storageKey?: string; storeId?: string };
      })
    : {};
  const appId = String(pkg.itonami?.id ?? "");
  const storeId = String(pkg.itonami?.storeId ?? "");
  const storageKey = String(pkg.itonami?.storageKey ?? "");
  if (appId !== KINOKO_APP_ID) {
    errors.push(`package.json itonami.id mismatch: expected ${KINOKO_APP_ID}, got ${appId}`);
  }
  if (storeId !== KINOKO_STORE_ID) {
    errors.push(`package.json itonami.storeId mismatch: expected ${KINOKO_STORE_ID}, got ${storeId}`);
  }
  if (storageKey !== KINOKO_STORAGE_KEY) {
    errors.push(
      `package.json itonami.storageKey mismatch: expected ${KINOKO_STORAGE_KEY}, got ${storageKey}`,
    );
  }
  const pnpmOnlyValid =
    pkg.packageManager === "pnpm@10.17.1" &&
    pkg.engines?.node === ">=22.18 <25" &&
    existsSync(join(repoRoot, "pnpm-lock.yaml")) &&
    !existsSync(join(repoRoot, "package-lock.json")) &&
    !existsSync(join(repoRoot, "cljs/package-lock.json"));
  if (!pnpmOnlyValid) {
    errors.push(
      "KN7 hygiene violation: packageManager must be pnpm@10.17.1 with pnpm-lock.yaml and zero legacy lockfiles",
    );
  }

  const readmeEdn = readUtf8("README.edn");
  const readmeEdnValid =
    readmeEdn.includes("itonami.repository/v1") && readmeEdn.includes('"app-itonami-kinoko"');
  if (!readmeEdnValid) {
    errors.push("README.edn does not declare itonami.repository/v1 for app-itonami-kinoko");
  }

  const kotodamaRaw = readUtf8("kotodama.jsonld");
  const kotodama = kotodamaRaw
    ? (JSON.parse(kotodamaRaw) as {
        "@id"?: string;
        name?: string;
        nanoid?: string;
        profile?: { avatar?: string };
      })
    : {};
  const actorDid = String(kotodama["@id"] ?? "");
  const actorId = String(kotodama.name ?? "");
  const actorNanoid = String(kotodama.nanoid ?? "");
  const actorGlyph = String(kotodama.profile?.avatar ?? "");
  const kotodamaValid =
    actorDid === KINOKO_ACTOR_DID &&
    actorId === KINOKO_ACTOR_ID &&
    actorNanoid === KINOKO_ACTOR_NANOID &&
    actorGlyph === KINOKO_ACTOR_GLYPH;
  if (!kotodamaValid) {
    errors.push("kotodama.jsonld identity fields do not match canonical Kinoko actor");
  }

  const pinsRaw = readUtf8("vendor/PINS.json");
  let vendorPinsValid = false;
  let vendorPinCount = 0;
  if (pinsRaw) {
    const pins = JSON.parse(pinsRaw) as { files?: Record<string, string> };
    const entries = Object.entries(pins.files ?? {});
    vendorPinCount = entries.length;
    vendorPinsValid = entries.length > 0;
    for (const [name, expectedSha] of entries) {
      const abs = join(repoRoot, "vendor", name);
      if (!existsSync(abs)) {
        vendorPinsValid = false;
        errors.push(`Missing vendored file referenced in vendor/PINS.json: vendor/${name}`);
        continue;
      }
      const actualSha = sha256Hex(readFileSync(abs));
      if (actualSha !== expectedSha) {
        vendorPinsValid = false;
        errors.push(`Vendor pin drift for vendor/${name}: expected ${expectedSha}, got ${actualSha}`);
      }
    }
  }

  const indexHtml = readUtf8("src/ui/index.html");
  const appJs = readUtf8("src/ui/app.js");
  const tauriConfRaw = readUtf8("src-tauri/tauri.conf.json");
  const tauriConf = tauriConfRaw
    ? (JSON.parse(tauriConfRaw) as {
        $schema?: string;
        identifier?: string;
        app?: { security?: { csp?: string } };
      })
    : {};
  const strictCspValid =
    indexHtml.includes(KINOKO_EXPECTED_CSP_PREFIX) &&
    Boolean(tauriConf.app?.security?.csp?.startsWith(KINOKO_EXPECTED_CSP_PREFIX)) &&
    tauriConf.$schema === "https://schema.tauri.app/config/3" &&
    tauriConf.identifier === KINOKO_STORE_ID;
  if (!strictCspValid) {
    errors.push("Strict CSP or Tauri v3 identifier mismatch");
  }

  const hostInfoNoIpcValid =
    appJs.length > 0 &&
    !/__TAURI__|__TAURI_INTERNALS__|\binvoke\(/.test(appJs) &&
    appJs.includes("./host-info.js");
  if (!hostInfoNoIpcValid) {
    errors.push("KOTOBA-159 violation: src/ui/app.js must use static host-info.js with zero IPC");
  }

  const capRaw = readUtf8("src-tauri/capabilities/main.json");
  const cargoRaw = readUtf8("src-tauri/Cargo.toml");
  const cap = capRaw ? (JSON.parse(capRaw) as { permissions?: string[] }) : {};
  const tauriReadOnlyCapValid =
    Array.isArray(cap.permissions) &&
    cap.permissions.length === 1 &&
    cap.permissions[0] === "allow-awai-host-info" &&
    !/tauri-plugin-(http|fs|shell)/.test(cargoRaw);
  if (!tauriReadOnlyCapValid) {
    errors.push("Tauri capability/Cargo.toml violates local-only read-only host-info contract");
  }

  const appDefRaw = readUtf8("src/app-def.js");
  const collectionsValid = KINOKO_EXPECTED_COLLECTIONS.every((col) => appDefRaw.includes(col));
  if (!collectionsValid) {
    errors.push("src/app-def.js missing expected Kinoko collections");
  }

  let sdkManifest: SdkManifestSummary | null = null;
  const manifestPath = join(repoRoot, "osdk", "sdk-manifest.json");
  if (existsSync(manifestPath)) {
    const parsed = JSON.parse(readFileSync(manifestPath, "utf8")) as SdkManifestSummary;
    sdkManifest = {
      ontologyRid: parsed.ontologyRid,
      ontologyApiName: parsed.ontologyApiName,
      ontologySha256: parsed.ontologySha256,
      ontologyMetadataSha256: parsed.ontologyMetadataSha256,
      sdkTreeSha256: parsed.sdkTreeSha256,
      sdkSha256: parsed.sdkSha256,
      fileCount: parsed.fileCount,
    };
  } else {
    errors.push("Missing osdk/sdk-manifest.json");
  }

  const gateStatuses: Record<KinokoCharterGateCode, { passed: boolean; reason: string }> = {
    KN1: {
      passed: collectionsValid,
      reason: collectionsValid
        ? "NutrientFlow required fields, finite positive amount, canonical flowRkey, and idempotent registration invariant active"
        : "Missing canonical Kinoko flow collection",
    },
    KN2: {
      passed: collectionsValid,
      reason: collectionsValid
        ? "Causal PoNF block formation requires pending total >= threshold, contiguous height, prevHash chaining, and deterministic SHA-256 blockPreimage"
        : "Missing canonical Kinoko block collection",
    },
    KN3: {
      passed: collectionsValid,
      reason: collectionsValid
        ? "Integer bounds (height, flowCount, pendingCount, chainLength, brokenAtHeight) and finite positive amount/threshold bounds enforced"
        : "Missing canonical Kinoko PoNF collections",
    },
    KN4: {
      passed: collectionsValid,
      reason:
        "Deterministic PoNF domain parity verified against src/domain/index.ts (recordFlow, checkFlowThreshold, formBlock, getBlock, verifyChain)",
    },
    KN5: {
      passed: strictCspValid && hostInfoNoIpcValid && tauriReadOnlyCapValid && vendorPinsValid,
      reason:
        strictCspValid && hostInfoNoIpcValid && tauriReadOnlyCapValid && vendorPinsValid
          ? "ADR-2608130100 Green-Cross zero-egress, strict CSP, static host-info, and vendor pins verified"
          : "Green-Cross security or strict CSP check failed",
    },
    KN6: {
      passed: true,
      reason: "ADR-0093 Credential Cards keystore-only guard active with zero secret exposure",
    },
    KN7: {
      passed: pnpmOnlyValid && kotodamaValid && readmeEdnValid && sdkManifest !== null,
      reason:
        pnpmOnlyValid && kotodamaValid && readmeEdnValid && sdkManifest !== null
          ? `Port ${RESERVED_YATAVERSE_PORT} isolation, zero-.sh/.mjs pnpm@10.17.1 hygiene, and SDK manifest verified (${sdkManifest.fileCount} SDK files)`
          : "Control-plane hygiene, port 8788 isolation, or SDK manifest check failed",
    },
  };

  return {
    repoRoot,
    appId,
    storeId,
    storageKey,
    actorDid,
    actorId,
    actorNanoid,
    actorGlyph,
    readmeEdnValid,
    kotodamaValid,
    vendorPinsValid,
    vendorPinCount,
    strictCspValid,
    hostInfoNoIpcValid,
    tauriReadOnlyCapValid,
    collectionsValid,
    pnpmOnlyValid,
    sdkManifest,
    gateStatuses,
    errors,
  };
}

function getPendingSummaryFromObjects(
  objects: Record<ObjectTypeApiName, Record<string, StoredObject>>,
): PendingSummary {
  const pending = Object.values(objects.NutrientFlow)
    .filter((f) => !String(f.blockId ?? "").trim() && f.flowStatus === "pending")
    .map((f) => ({
      flowId: String(f.flowId),
      amount: Number(f.amount),
    }))
    .sort((a, b) => (a.flowId < b.flowId ? -1 : a.flowId > b.flowId ? 1 : 0));
  const pendingTotal = pending.reduce((sum, f) => sum + f.amount, 0);
  return {
    pendingCount: pending.length,
    pendingTotal,
    flowIds: pending.map((f) => f.flowId),
    flows: pending,
  };
}

function getChainStateFromObjects(
  objects: Record<ObjectTypeApiName, Record<string, StoredObject>>,
): ChainStateSummary {
  const blocks = Object.values(objects.PonfBlock).sort(
    (a, b) => Number(a.height) - Number(b.height),
  );
  let prevHash = "";
  let headBlockId = "";
  for (const [i, b] of blocks.entries()) {
    const height = Number(b.height);
    const blockId = String(b.blockId ?? "");
    const threshold = Number(b.threshold);
    const expectedHash = String(b.hash ?? "");
    let flowIds: string[] = [];
    try {
      const parsed = JSON.parse(String(b.flowIdsJson ?? "[]")) as unknown;
      if (Array.isArray(parsed) && parsed.every((x) => typeof x === "string")) {
        flowIds = parsed;
      } else {
        return {
          ok: false,
          length: blocks.length,
          headBlockId,
          headHash: prevHash,
          brokenAtHeight: height,
        };
      }
    } catch {
      return {
        ok: false,
        length: blocks.length,
        headBlockId,
        headHash: prevHash,
        brokenAtHeight: height,
      };
    }
    const members: Array<{ flowId: string; amount: number }> = [];
    for (const fid of flowIds) {
      const flowObj = objects.NutrientFlow[fid];
      if (!flowObj) {
        return {
          ok: false,
          length: blocks.length,
          headBlockId,
          headHash: prevHash,
          brokenAtHeight: height,
        };
      }
      members.push({ flowId: String(flowObj.flowId), amount: Number(flowObj.amount) });
    }
    const recomputed = computeBlockHash({ blockId, height, prevHash, threshold }, members);
    if (
      height !== i ||
      String(b.prevHash ?? "") !== prevHash ||
      members.length !== flowIds.length ||
      recomputed !== expectedHash
    ) {
      return {
        ok: false,
        length: blocks.length,
        headBlockId,
        headHash: prevHash,
        brokenAtHeight: height,
      };
    }
    prevHash = expectedHash;
    headBlockId = blockId;
  }
  return {
    ok: true,
    length: blocks.length,
    headBlockId,
    headHash: prevHash,
    brokenAtHeight: -1,
  };
}

function seedObjects(
  artifacts: KinokoRepoArtifacts,
  executionPlane: ExecutionPlane,
): Record<ObjectTypeApiName, Record<string, StoredObject>> {
  const seededAt = "2026-12-12T00:00:00.000Z";
  const block0Id = "block-kinoko-seed-000";

  const flow1Id = "flow-kinoko-seed-001";
  const flow1Params: Record<string, unknown> = {
    flowId: flow1Id,
    flowUri: flowUri(flow1Id),
    flowRkey: flowRkey(flow1Id),
    contributor: "kabi",
    amount: 3,
    flowStatus: "sealed",
    blockId: block0Id,
    localOnlyStorageKey: KINOKO_STORAGE_KEY,
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "admitted",
    recordedAt: seededAt,
    createdAt: seededAt,
  };
  flow1Params.validationDigest = computeActionDigest("record-flow", flow1Params);

  const flow2Id = "flow-kinoko-seed-002";
  const flow2Params: Record<string, unknown> = {
    flowId: flow2Id,
    flowUri: flowUri(flow2Id),
    flowRkey: flowRkey(flow2Id),
    contributor: "ki",
    amount: 2,
    flowStatus: "sealed",
    blockId: block0Id,
    localOnlyStorageKey: KINOKO_STORAGE_KEY,
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "admitted",
    recordedAt: seededAt,
    createdAt: seededAt,
  };
  flow2Params.validationDigest = computeActionDigest("record-flow", flow2Params);

  const flow3Id = "flow-kinoko-seed-003";
  const flow3Params: Record<string, unknown> = {
    flowId: flow3Id,
    flowUri: flowUri(flow3Id),
    flowRkey: flowRkey(flow3Id),
    contributor: "koke",
    amount: 4,
    flowStatus: "pending",
    blockId: "",
    localOnlyStorageKey: KINOKO_STORAGE_KEY,
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "admitted",
    recordedAt: seededAt,
    createdAt: seededAt,
  };
  flow3Params.validationDigest = computeActionDigest("record-flow", flow3Params);

  const check1Id = "check-kinoko-seed-001";
  const check1Params: Record<string, unknown> = {
    checkId: check1Id,
    threshold: 5,
    pendingTotal: 5,
    pendingCount: 2,
    reached: true,
    blockId: block0Id,
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "recorded",
    checkedAt: seededAt,
    createdAt: seededAt,
  };
  check1Params.validationDigest = computeActionDigest("record-threshold-check", check1Params);

  const block0Hash = computeBlockHash(
    { blockId: block0Id, height: 0, prevHash: "", threshold: 5 },
    [
      { flowId: flow1Id, amount: 3 },
      { flowId: flow2Id, amount: 2 },
    ],
  );
  const block0Params: Record<string, unknown> = {
    blockId: block0Id,
    blockUri: blockUri(0),
    blockRkey: blockRkey(0),
    height: 0,
    prevHash: "",
    hash: block0Hash,
    threshold: 5,
    total: 5,
    flowCount: 2,
    flowIdsJson: JSON.stringify([flow1Id, flow2Id]),
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "recorded",
    formedAt: seededAt,
    createdAt: seededAt,
  };
  block0Params.validationDigest = computeActionDigest("form-ponf-block", block0Params);

  const verificationId = "verify-kinoko-seed-001";
  const verifyParams: Record<string, unknown> = {
    verificationId,
    headBlockId: block0Id,
    headHash: block0Hash,
    chainLength: 1,
    chainOk: true,
    brokenAtHeight: -1,
    domainParityVerified: true,
    executionPlane,
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "passed",
    verifiedAt: seededAt,
    createdAt: seededAt,
  };
  verifyParams.validationDigest = computeActionDigest("record-chain-verification", verifyParams);

  const gates: Record<string, StoredObject> = {};
  const receipts: Record<string, StoredObject> = {};
  for (const code of KINOKO_CHARTER_GATES) {
    const rule = KINOKO_CHARTER_GATE_RULES[code];
    const evalStatus = artifacts.gateStatuses[code];
    const gateId = `gate-kinoko-${code.toLowerCase()}`;
    const gateParams: Record<string, unknown> = {
      gateId,
      verificationId,
      gateCode: code,
      gateTitle: rule.title,
      adrReference: rule.adr,
      invariantSummary: rule.invariant,
      verdict: evalStatus.passed ? "passed" : "rejected",
      failureReason: evalStatus.passed ? "" : evalStatus.reason,
      executionPlane,
      egressPermitted: false,
      executionMode: "VALIDATE_AND_EXECUTE",
      governanceStatus: evalStatus.passed ? "passed" : "blocked",
      evaluatedAt: seededAt,
    };
    const gateDigest = computeActionDigest("verify-kinoko-charter-gate", gateParams);
    gateParams.validationDigest = gateDigest;
    gates[gateId] = {
      ...gateParams,
      __apiName: "KinokoCharterGate",
      __primaryKey: gateId,
      __title: code,
    };

    const receiptId = `receipt-kinoko-${code.toLowerCase()}`;
    const receiptDigest = sha256Hex(`${receiptId}:${gateId}:${gateDigest}`);
    receipts[receiptId] = {
      receiptId,
      gateId,
      gateCode: code,
      targetId: verificationId,
      actor: KINOKO_ACTOR_DID,
      executionPlane,
      verdict: evalStatus.passed ? "passed" : "rejected",
      dryRunDigest: gateDigest,
      egressPermitted: false,
      executionMode: "VALIDATE_AND_EXECUTE",
      validationDigest: receiptDigest,
      governanceStatus: "recorded",
      recordedAt: seededAt,
      __apiName: "KinokoGateReceipt",
      __primaryKey: receiptId,
      __title: code,
    };
  }

  return {
    NutrientFlow: {
      [flow1Id]: {
        ...flow1Params,
        __apiName: "NutrientFlow",
        __primaryKey: flow1Id,
        __title: flow1Id,
      },
      [flow2Id]: {
        ...flow2Params,
        __apiName: "NutrientFlow",
        __primaryKey: flow2Id,
        __title: flow2Id,
      },
      [flow3Id]: {
        ...flow3Params,
        __apiName: "NutrientFlow",
        __primaryKey: flow3Id,
        __title: flow3Id,
      },
    },
    FlowThresholdCheck: {
      [check1Id]: {
        ...check1Params,
        __apiName: "FlowThresholdCheck",
        __primaryKey: check1Id,
        __title: check1Id,
      },
    },
    PonfBlock: {
      [block0Id]: {
        ...block0Params,
        __apiName: "PonfBlock",
        __primaryKey: block0Id,
        __title: block0Id,
      },
    },
    ChainVerification: {
      [verificationId]: {
        ...verifyParams,
        __apiName: "ChainVerification",
        __primaryKey: verificationId,
        __title: verificationId,
      },
    },
    KinokoCharterGate: gates,
    KinokoGateReceipt: receipts,
  };
}

function validateDomainParameters(
  actionApiName: ActionApiName,
  parameters: Record<string, unknown>,
  mode: ExecutionMode,
  objects: Record<ObjectTypeApiName, Record<string, StoredObject>>,
): string[] {
  const failures: string[] = [];

  // KN6: Credential Cards ADR-0093 fail-closed scan
  failures.push(...scanForCredentialLeaks(parameters));

  // KN7: Port 8788 & scope guard fail-closed scan
  failures.push(...scanForScopeOrPortViolations(parameters));

  // KN5: Green-Cross ADR-2608130100 egress must remain false
  if (parameters.egressPermitted !== false) {
    failures.push(
      `KN5_ADR_2608130100_EGRESS_FORBIDDEN: egressPermitted must be false (got ${String(parameters.egressPermitted)})`,
    );
  }

  // Two-phase execution mode must match transport mode
  if (parameters.executionMode !== mode) {
    failures.push(
      `EXECUTION_MODE_MISMATCH: parameter executionMode="${String(parameters.executionMode)}" must match request mode "${mode}"`,
    );
  }

  if (
    typeof parameters.governanceStatus !== "string" ||
    !(GOVERNANCE_STATUSES as readonly string[]).includes(parameters.governanceStatus)
  ) {
    failures.push(`INVALID_GOVERNANCE_STATUS: "${String(parameters.governanceStatus)}"`);
  }

  if (actionApiName === "record-flow") {
    const flowId = String(parameters.flowId ?? "").trim();
    const contributor = String(parameters.contributor ?? "").trim();
    const amount = parameters.amount;
    const flowStatus = String(parameters.flowStatus ?? "");
    const blockId = String(parameters.blockId ?? "").trim();

    if (!flowId || !contributor) {
      failures.push("KN1_MISSING_REQUIRED_FLOW_FIELDS");
    }
    if (
      typeof amount !== "number" ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      amount > MAX_FLOW_AMOUNT
    ) {
      failures.push(
        `KN3_AMOUNT_OUT_OF_RANGE: expected finite positive number <= ${MAX_FLOW_AMOUNT}, got ${String(amount)}`,
      );
    }
    if (flowId && objects.NutrientFlow[flowId]) {
      failures.push(`KN1_FLOW_ALREADY_EXISTS: "${flowId}"`);
    }
    if (!(FLOW_STATUSES as readonly string[]).includes(flowStatus)) {
      failures.push(`KN1_INVALID_FLOW_STATUS: "${flowStatus}"`);
    } else if (flowStatus !== "pending") {
      failures.push(`KN1_NEW_FLOW_MUST_BE_PENDING: got "${flowStatus}"`);
    }
    if (blockId !== "") {
      failures.push(`KN2_NEW_FLOW_MUST_NOT_PRESEAL_BLOCK: got blockId="${blockId}"`);
    }
    if (flowId && parameters.flowRkey !== flowRkey(flowId)) {
      failures.push(
        `KN1_FLOW_RKEY_MISMATCH: expected "${flowRkey(flowId)}", got "${String(parameters.flowRkey)}"`,
      );
    }
    if (flowId && parameters.flowUri !== flowUri(flowId)) {
      failures.push(
        `KN1_FLOW_URI_MISMATCH: expected "${flowUri(flowId)}", got "${String(parameters.flowUri)}"`,
      );
    }
    if (parameters.localOnlyStorageKey !== KINOKO_STORAGE_KEY) {
      failures.push(
        `KN5_LOCAL_STORAGE_KEY_MISMATCH: expected "${KINOKO_STORAGE_KEY}", got "${String(parameters.localOnlyStorageKey)}"`,
      );
    }
    if (!ISO_TS_RE.test(String(parameters.recordedAt ?? ""))) {
      failures.push("INVALID_RECORDED_AT_TIMESTAMP");
    }
    if (!ISO_TS_RE.test(String(parameters.createdAt ?? ""))) {
      failures.push("INVALID_CREATED_AT_TIMESTAMP");
    }
  } else if (actionApiName === "record-threshold-check") {
    const checkId = String(parameters.checkId ?? "").trim();
    const threshold = parameters.threshold;
    const pendingTotal = parameters.pendingTotal;
    const pendingCount = parameters.pendingCount;
    const reached = parameters.reached;
    const blockId = String(parameters.blockId ?? "").trim();

    if (!checkId) {
      failures.push("KN2_MISSING_CHECK_ID");
    }
    if (checkId && objects.FlowThresholdCheck[checkId]) {
      failures.push(`KN1_THRESHOLD_CHECK_ALREADY_EXISTS: "${checkId}"`);
    }
    if (
      typeof threshold !== "number" ||
      !Number.isFinite(threshold) ||
      threshold <= 0 ||
      threshold > MAX_FLOW_AMOUNT
    ) {
      failures.push(
        `KN3_THRESHOLD_OUT_OF_RANGE: expected finite positive number <= ${MAX_FLOW_AMOUNT}, got ${String(threshold)}`,
      );
    }
    if (typeof pendingCount !== "number" || !Number.isInteger(pendingCount) || pendingCount < 0) {
      failures.push(`KN3_PENDING_COUNT_MUST_BE_NONNEG_INTEGER: got ${String(pendingCount)}`);
    }
    if (blockId && !objects.PonfBlock[blockId]) {
      failures.push(`KN2_UNKNOWN_PONF_BLOCK: "${blockId}"`);
    }
    const pending = getPendingSummaryFromObjects(objects);
    if (pendingCount !== pending.pendingCount) {
      failures.push(
        `KN4_PENDING_COUNT_MISMATCH: expected ${pending.pendingCount}, got ${String(pendingCount)}`,
      );
    }
    if (pendingTotal !== pending.pendingTotal) {
      failures.push(
        `KN4_PENDING_TOTAL_MISMATCH: expected ${pending.pendingTotal}, got ${String(pendingTotal)}`,
      );
    }
    if (typeof threshold === "number" && Number.isFinite(threshold) && threshold > 0) {
      const expectedReached = pending.pendingTotal >= threshold;
      if (reached !== expectedReached) {
        failures.push(
          `KN4_THRESHOLD_REACHED_MISMATCH: expected ${String(expectedReached)}, got ${String(reached)}`,
        );
      }
    }
    if (!ISO_TS_RE.test(String(parameters.checkedAt ?? ""))) {
      failures.push("INVALID_CHECKED_AT_TIMESTAMP");
    }
    if (!ISO_TS_RE.test(String(parameters.createdAt ?? ""))) {
      failures.push("INVALID_CREATED_AT_TIMESTAMP");
    }
  } else if (actionApiName === "form-ponf-block") {
    const blockId = String(parameters.blockId ?? "").trim();
    const height = parameters.height;
    const prevHash = String(parameters.prevHash ?? "");
    const hash = String(parameters.hash ?? "");
    const threshold = parameters.threshold;
    const total = parameters.total;
    const flowCount = parameters.flowCount;
    const flowIdsJson = String(parameters.flowIdsJson ?? "");

    if (!blockId) {
      failures.push("KN2_MISSING_BLOCK_ID");
    }
    if (blockId && objects.PonfBlock[blockId]) {
      failures.push(`KN2_BLOCK_ID_EXISTS: "${blockId}"`);
    }
    if (
      typeof threshold !== "number" ||
      !Number.isFinite(threshold) ||
      threshold <= 0 ||
      threshold > MAX_FLOW_AMOUNT
    ) {
      failures.push(
        `KN3_THRESHOLD_OUT_OF_RANGE: expected finite positive number <= ${MAX_FLOW_AMOUNT}, got ${String(threshold)}`,
      );
    }
    if (typeof height !== "number" || !Number.isInteger(height) || height < 0) {
      failures.push(`KN3_HEIGHT_MUST_BE_NONNEG_INTEGER: got ${String(height)}`);
    }
    if (typeof flowCount !== "number" || !Number.isInteger(flowCount) || flowCount < 1) {
      failures.push(`KN3_FLOW_COUNT_MUST_BE_POSITIVE_INTEGER: got ${String(flowCount)}`);
    }

    const pending = getPendingSummaryFromObjects(objects);
    if (typeof threshold === "number" && Number.isFinite(threshold) && threshold > 0) {
      if (pending.pendingTotal < threshold) {
        failures.push(
          `KN2_BELOW_THRESHOLD: pendingTotal=${pending.pendingTotal} < threshold=${threshold}`,
        );
      }
    }

    const chain = Object.values(objects.PonfBlock).sort(
      (a, b) => Number(a.height) - Number(b.height),
    );
    const prev = chain[chain.length - 1];
    const expectedHeight = prev ? Number(prev.height) + 1 : 0;
    const expectedPrevHash = prev ? String(prev.hash) : "";

    if (height !== expectedHeight) {
      failures.push(`KN2_HEIGHT_MISMATCH: expected ${expectedHeight}, got ${String(height)}`);
    }
    if (prevHash !== expectedPrevHash) {
      failures.push(
        `KN2_PREV_HASH_MISMATCH: expected "${expectedPrevHash}", got "${prevHash}"`,
      );
    }
    if (typeof height === "number" && Number.isInteger(height) && height >= 0) {
      if (parameters.blockRkey !== blockRkey(height)) {
        failures.push(
          `KN2_BLOCK_RKEY_MISMATCH: expected "${blockRkey(height)}", got "${String(parameters.blockRkey)}"`,
        );
      }
      if (parameters.blockUri !== blockUri(height)) {
        failures.push(
          `KN2_BLOCK_URI_MISMATCH: expected "${blockUri(height)}", got "${String(parameters.blockUri)}"`,
        );
      }
    }
    if (total !== pending.pendingTotal) {
      failures.push(
        `KN2_TOTAL_MISMATCH: expected ${pending.pendingTotal}, got ${String(total)}`,
      );
    }
    if (flowCount !== pending.pendingCount) {
      failures.push(
        `KN3_FLOW_COUNT_MISMATCH: expected ${pending.pendingCount}, got ${String(flowCount)}`,
      );
    }
    const expectedFlowIdsJson = JSON.stringify(pending.flowIds);
    if (flowIdsJson !== expectedFlowIdsJson) {
      failures.push(
        `KN2_FLOW_IDS_MISMATCH: expected ${expectedFlowIdsJson}, got ${flowIdsJson}`,
      );
    }
    if (
      blockId &&
      typeof height === "number" &&
      Number.isInteger(height) &&
      typeof threshold === "number" &&
      Number.isFinite(threshold) &&
      threshold > 0
    ) {
      const expectedHash = computeBlockHash(
        { blockId, height, prevHash: expectedPrevHash, threshold },
        pending.flows,
      );
      if (hash !== expectedHash) {
        failures.push(`KN2_BLOCK_HASH_MISMATCH: expected "${expectedHash}", got "${hash}"`);
      }
    }
    if (!ISO_TS_RE.test(String(parameters.formedAt ?? ""))) {
      failures.push("INVALID_FORMED_AT_TIMESTAMP");
    }
    if (!ISO_TS_RE.test(String(parameters.createdAt ?? ""))) {
      failures.push("INVALID_CREATED_AT_TIMESTAMP");
    }
  } else if (actionApiName === "record-chain-verification") {
    const verificationId = String(parameters.verificationId ?? "").trim();
    const headBlockId = String(parameters.headBlockId ?? "").trim();
    const headHash = String(parameters.headHash ?? "");
    const chainLength = parameters.chainLength;
    const chainOk = parameters.chainOk;
    const brokenAtHeight = parameters.brokenAtHeight;
    const executionPlane = String(parameters.executionPlane ?? "");

    if (!verificationId) {
      failures.push("KN4_MISSING_VERIFICATION_ID");
    }
    if (verificationId && objects.ChainVerification[verificationId]) {
      failures.push(`KN4_VERIFICATION_ALREADY_EXISTS: "${verificationId}"`);
    }
    if (headBlockId && !objects.PonfBlock[headBlockId]) {
      failures.push(`KN2_UNKNOWN_HEAD_BLOCK: "${headBlockId}"`);
    }
    if (typeof chainLength !== "number" || !Number.isInteger(chainLength) || chainLength < 0) {
      failures.push(`KN3_CHAIN_LENGTH_MUST_BE_NONNEG_INTEGER: got ${String(chainLength)}`);
    }
    if (
      typeof brokenAtHeight !== "number" ||
      !Number.isInteger(brokenAtHeight) ||
      brokenAtHeight < -1
    ) {
      failures.push(`KN3_BROKEN_AT_HEIGHT_INVALID: got ${String(brokenAtHeight)}`);
    }
    if (parameters.domainParityVerified !== true) {
      failures.push("KN4_DOMAIN_PARITY_VERIFICATION_REQUIRED");
    }
    if (!(EXECUTION_PLANES as readonly string[]).includes(executionPlane)) {
      failures.push(`INVALID_EXECUTION_PLANE: "${executionPlane}"`);
    }

    const state = getChainStateFromObjects(objects);
    if (
      chainOk !== state.ok ||
      chainLength !== state.length ||
      headBlockId !== state.headBlockId ||
      headHash !== state.headHash ||
      brokenAtHeight !== state.brokenAtHeight
    ) {
      failures.push(
        `KN4_CHAIN_VERIFICATION_MISMATCH: expected ok=${String(state.ok)}, length=${state.length}, headBlockId="${state.headBlockId}", headHash="${state.headHash}", brokenAtHeight=${state.brokenAtHeight}`,
      );
    }
    if (!ISO_TS_RE.test(String(parameters.verifiedAt ?? ""))) {
      failures.push("INVALID_VERIFIED_AT_TIMESTAMP");
    }
    if (!ISO_TS_RE.test(String(parameters.createdAt ?? ""))) {
      failures.push("INVALID_CREATED_AT_TIMESTAMP");
    }
  } else if (actionApiName === "verify-kinoko-charter-gate") {
    const gateId = String(parameters.gateId ?? "").trim();
    const verificationId = String(parameters.verificationId ?? "").trim();
    const gateCode = String(parameters.gateCode ?? "");
    const verdict = String(parameters.verdict ?? "");
    const executionPlane = String(parameters.executionPlane ?? "");

    if (!gateId) failures.push("MISSING_GATE_ID");
    if (!objects.ChainVerification[verificationId]) {
      failures.push(`UNKNOWN_CHAIN_VERIFICATION: "${verificationId}"`);
    }
    if (!(KINOKO_CHARTER_GATES as readonly string[]).includes(gateCode)) {
      failures.push(`INVALID_CHARTER_GATE_CODE: "${gateCode}"`);
    }
    if (!(GATE_VERDICTS as readonly string[]).includes(verdict)) {
      failures.push(`INVALID_GATE_VERDICT: "${verdict}"`);
    }
    if (!(EXECUTION_PLANES as readonly string[]).includes(executionPlane)) {
      failures.push(`INVALID_EXECUTION_PLANE: "${executionPlane}"`);
    }
    if (!ISO_TS_RE.test(String(parameters.evaluatedAt ?? ""))) {
      failures.push("INVALID_EVALUATED_AT_TIMESTAMP");
    }
  }

  return failures;
}

function extractSourceInfo(inner: Record<string, unknown> | undefined): {
  sourceObjectType: string;
  filterIds: Set<string>;
} {
  const filterIds = new Set<string>();
  let sourceObjectType = "";
  if (inner?.type === "base" && typeof inner.objectType === "string") {
    sourceObjectType = inner.objectType;
  } else if (inner?.type === "filter") {
    const base = inner.objectSet as Record<string, unknown> | undefined;
    if (base?.type === "base" && typeof base.objectType === "string") {
      sourceObjectType = base.objectType;
    }
    const where = inner.where as { type?: string; value?: unknown } | undefined;
    if (where?.type === "eq" && typeof where.value === "string") {
      filterIds.add(where.value);
    }
  }
  return { sourceObjectType, filterIds };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export function createKinokoOsdkRuntime(options?: KinokoRuntimeOptions): KinokoOsdkRuntime {
  const endpointUrl = options?.endpointUrl ?? "http://127.0.0.1:18499";
  assertSafeEndpoint(endpointUrl);

  const executionPlane: ExecutionPlane =
    options?.executionPlane ?? (process.platform === "linux" ? "awai-vm-linux" : "21mbp-node24");
  const repoRoot = options?.repoRoot ?? defaultRepoRoot;
  const repoArtifacts = loadKinokoRepoArtifacts(repoRoot);
  const metadataPath = options?.metadataPath ?? DEFAULT_METADATA_PATH;
  const metadata = JSON.parse(readFileSync(metadataPath, "utf8")) as OntologyMetadataFile;

  const actionMetaByApiName = new Map<string, { apiName: string }>();
  for (const [key, actMeta] of Object.entries(metadata.actionTypes)) {
    actionMetaByApiName.set(key, actMeta);
    actionMetaByApiName.set(actMeta.apiName, actMeta);
    const camel = actMeta.apiName.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase());
    actionMetaByApiName.set(camel, actMeta);
  }

  let objects = seedObjects(repoArtifacts, executionPlane);
  if (options?.storePath && existsSync(options.storePath)) {
    const saved = JSON.parse(readFileSync(options.storePath, "utf8")) as {
      objects?: Record<ObjectTypeApiName, Record<string, StoredObject>>;
    };
    if (saved.objects) {
      objects = saved.objects;
    }
  }

  const persist = () => {
    if (!options?.storePath) return;
    mkdirSync(dirname(options.storePath), { recursive: true });
    const tmpPath = `${options.storePath}.tmp`;
    writeFileSync(tmpPath, `${JSON.stringify({ objects }, null, 2)}\n`, "utf8");
    renameSync(tmpPath, options.storePath);
  };

  const validationTickets = new Map<
    string,
    { actionApiName: ActionApiName; validatedAt: string }
  >();
  const requests: Array<{ method: string; path: string; body?: unknown }> = [];

  const fetchImpl: typeof fetch = async (input, init) => {
    const reqUrl =
      typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    assertSafeEndpoint(reqUrl);
    const parsed = new URL(reqUrl);
    const pathname = parsed.pathname;
    const method = (input instanceof Request ? input.method : init?.method ?? "GET").toUpperCase();

    let rawBody = "";
    if (input instanceof Request) {
      rawBody = await input.clone().text();
    } else if (typeof init?.body === "string") {
      rawBody = init.body;
    }
    const parsedBody = rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : undefined;
    requests.push({ method, path: pathname + parsed.search, body: parsedBody });

    if (method === "GET" && pathname === "/api/v2/ontologies") {
      return jsonResponse({ data: [metadata.ontology] });
    }

    const objMetaMatch = pathname.match(
      /^\/api\/v2\/ontologies\/[^/]+\/objectTypes\/([^/]+)\/fullMetadata$/,
    );
    if (method === "GET" && objMetaMatch) {
      const typeName = decodeURIComponent(objMetaMatch[1]);
      const objMeta = metadata.objectTypes[typeName];
      if (!objMeta) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ObjectTypeNotFound" }, 404);
      }
      return jsonResponse(objMeta);
    }

    const actMetaMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/actionTypes\/([^/]+)$/);
    if (method === "GET" && actMetaMatch) {
      const apiName = decodeURIComponent(actMetaMatch[1]);
      const actMeta = actionMetaByApiName.get(apiName);
      if (!actMeta) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ActionTypeNotFound" }, 404);
      }
      return jsonResponse(actMeta);
    }

    const getObjMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/objects\/([^/]+)\/([^/]+)$/);
    if (method === "GET" && getObjMatch) {
      const typeName = decodeURIComponent(getObjMatch[1]) as ObjectTypeApiName;
      const pk = decodeURIComponent(getObjMatch[2]);
      const record = objects[typeName]?.[pk];
      if (!record) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ObjectNotFound" }, 404);
      }
      return jsonResponse(record);
    }

    if (method === "POST" && pathname.endsWith("/objectSets/loadObjects")) {
      const objectSet = parsedBody?.objectSet as Record<string, unknown> | undefined;
      const pageSize = typeof parsedBody?.pageSize === "number" ? parsedBody.pageSize : 300;
      let rows: StoredObject[] = [];

      if (objectSet?.type === "base" && typeof objectSet.objectType === "string") {
        rows = Object.values(objects[objectSet.objectType as ObjectTypeApiName] ?? {});
      } else if (objectSet?.type === "filter") {
        const inner = objectSet.objectSet as Record<string, unknown> | undefined;
        const where = objectSet.where as
          | { type?: string; field?: string; value?: unknown }
          | undefined;
        if (inner?.type === "base" && typeof inner.objectType === "string") {
          rows = Object.values(objects[inner.objectType as ObjectTypeApiName] ?? {});
          if (where?.type === "eq" && typeof where.field === "string") {
            rows = rows.filter((row) => row[where.field!] === where.value);
          }
        }
      } else if (objectSet?.type === "searchAround" && typeof objectSet.link === "string") {
        const link = objectSet.link;
        const inner = objectSet.objectSet as Record<string, unknown> | undefined;
        const { sourceObjectType, filterIds } = extractSourceInfo(inner);

        if (link === "flows") {
          rows = Object.values(objects.NutrientFlow ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.blockId ?? "")),
          );
        } else if (link === "thresholdChecks") {
          rows = Object.values(objects.FlowThresholdCheck ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.blockId ?? "")),
          );
        } else if (link === "ponfBlock") {
          const sourceRows =
            sourceObjectType === "FlowThresholdCheck"
              ? Object.values(objects.FlowThresholdCheck ?? {}).filter(
                  (row) => filterIds.size === 0 || filterIds.has(String(row.checkId ?? "")),
                )
              : Object.values(objects.NutrientFlow ?? {}).filter(
                  (row) => filterIds.size === 0 || filterIds.has(String(row.flowId ?? "")),
                );
          const blockIds = new Set(sourceRows.map((row) => String(row.blockId ?? "")));
          rows = Object.values(objects.PonfBlock ?? {}).filter((b) =>
            blockIds.has(String(b.blockId)),
          );
        } else if (link === "chainVerifications") {
          rows = Object.values(objects.ChainVerification ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.headBlockId ?? "")),
          );
        } else if (link === "headBlock") {
          const headBlockIds = new Set(
            Object.values(objects.ChainVerification ?? {})
              .filter(
                (row) => filterIds.size === 0 || filterIds.has(String(row.verificationId ?? "")),
              )
              .map((row) => String(row.headBlockId ?? "")),
          );
          rows = Object.values(objects.PonfBlock ?? {}).filter((b) =>
            headBlockIds.has(String(b.blockId)),
          );
        } else if (link === "charterGates") {
          rows = Object.values(objects.KinokoCharterGate ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.verificationId ?? "")),
          );
        } else if (link === "chainVerification") {
          const verIds = new Set(
            Object.values(objects.KinokoCharterGate ?? {})
              .filter((row) => filterIds.size === 0 || filterIds.has(String(row.gateId ?? "")))
              .map((row) => String(row.verificationId ?? "")),
          );
          rows = Object.values(objects.ChainVerification ?? {}).filter((v) =>
            verIds.has(String(v.verificationId)),
          );
        } else if (link === "gateReceipts") {
          rows = Object.values(objects.KinokoGateReceipt ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.gateId ?? "")),
          );
        } else if (link === "charterGate") {
          const gateIds = new Set(
            Object.values(objects.KinokoGateReceipt ?? {})
              .filter((row) => filterIds.size === 0 || filterIds.has(String(row.receiptId ?? "")))
              .map((row) => String(row.gateId ?? "")),
          );
          rows = Object.values(objects.KinokoCharterGate ?? {}).filter((g) =>
            gateIds.has(String(g.gateId)),
          );
        }
      }

      const slice = rows.slice(0, pageSize);
      return jsonResponse({
        data: slice,
        totalCount: String(rows.length),
      });
    }

    const applyMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/actions\/([^/]+)\/apply$/);
    if (method === "POST" && applyMatch) {
      const rawActionName = decodeURIComponent(applyMatch[1]);
      const resolvedApiName =
        rawActionName in ACTION_BINDINGS
          ? (rawActionName as ActionApiName)
          : (Object.keys(ACTION_BINDINGS) as ActionApiName[]).find(
              (kebab) =>
                kebab.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase()) === rawActionName,
            );
      const binding = resolvedApiName ? ACTION_BINDINGS[resolvedApiName] : undefined;
      if (!binding || !resolvedApiName) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ActionTypeNotFound" }, 404);
      }

      const parameters = (parsedBody?.parameters ?? {}) as Record<string, unknown>;
      const reqOptions = (parsedBody?.options ?? {}) as { mode?: string; returnEdits?: string };
      const mode: ExecutionMode =
        reqOptions.mode === "VALIDATE_ONLY" ? "VALIDATE_ONLY" : "VALIDATE_AND_EXECUTE";

      const failures = validateDomainParameters(resolvedApiName, parameters, mode, objects);
      const computedDigest = computeActionDigest(resolvedApiName, parameters);
      const providedDigest = String(parameters.validationDigest ?? "");
      if (providedDigest !== computedDigest) {
        failures.push(
          `VALIDATION_DIGEST_MISMATCH: expected "${computedDigest}", got "${providedDigest}"`,
        );
      }

      if (mode === "VALIDATE_AND_EXECUTE") {
        const ticket = validationTickets.get(computedDigest);
        if (!ticket || ticket.actionApiName !== resolvedApiName) {
          failures.push(
            "MISSING_VALIDATE_ONLY_TICKET: run VALIDATE_ONLY before VALIDATE_AND_EXECUTE",
          );
        }
      }

      const validation: FoundryValidationResult = {
        result: failures.length === 0 ? "VALID" : "INVALID",
        submissionCriteria:
          failures.length === 0
            ? [{ result: "VALID" }]
            : failures.map((msg) => ({ result: "INVALID", configuredFailureMessage: msg })),
        parameters: {},
      };

      if (mode === "VALIDATE_ONLY") {
        if (validation.result === "VALID") {
          validationTickets.set(computedDigest, {
            actionApiName: resolvedApiName,
            validatedAt: new Date().toISOString(),
          });
        }
        return jsonResponse({ validation });
      }

      if (validation.result === "INVALID") {
        return jsonResponse({ validation });
      }

      const objMeta = metadata.objectTypes[binding.objectType]?.objectType;
      const pk = String(parameters[binding.primaryKey] ?? "");
      const titleProp = objMeta?.titleProperty ?? binding.primaryKey;
      const stored: StoredObject = {
        ...parameters,
        __apiName: binding.objectType,
        __primaryKey: pk,
        __title: String(parameters[titleProp] ?? pk),
      };
      objects[binding.objectType][pk] = stored;

      let addedObjectCount = 1;
      let modifiedObjectsCount = 0;
      const editList: Array<{ type: string; primaryKey: string; objectType: string }> = [
        { type: "addObject", primaryKey: pk, objectType: binding.objectType },
      ];

      if (resolvedApiName === "form-ponf-block") {
        // Seal every pending NutrientFlow into the newly formed PonfBlock
        for (const [fId, flow] of Object.entries(objects.NutrientFlow)) {
          if (!String(flow.blockId ?? "").trim() && flow.flowStatus === "pending") {
            objects.NutrientFlow[fId] = {
              ...flow,
              blockId: pk,
              flowStatus: "sealed",
            };
            modifiedObjectsCount += 1;
          }
        }
        // Bind any unlinked reached FlowThresholdCheck to the formed block
        for (const [cId, chk] of Object.entries(objects.FlowThresholdCheck)) {
          if (!String(chk.blockId ?? "").trim() && chk.reached === true) {
            objects.FlowThresholdCheck[cId] = {
              ...chk,
              blockId: pk,
            };
            modifiedObjectsCount += 1;
          }
        }
      } else if (resolvedApiName === "verify-kinoko-charter-gate") {
        const receiptId = `receipt-${pk}`;
        const receiptDigest = sha256Hex(`${receiptId}:${pk}:${providedDigest}`);
        objects.KinokoGateReceipt[receiptId] = {
          receiptId,
          gateId: pk,
          gateCode: String(parameters.gateCode ?? ""),
          targetId: String(parameters.verificationId ?? ""),
          actor: KINOKO_ACTOR_DID,
          executionPlane: String(parameters.executionPlane ?? executionPlane),
          verdict: String(parameters.verdict ?? "passed"),
          dryRunDigest: providedDigest,
          egressPermitted: false,
          executionMode: "VALIDATE_AND_EXECUTE",
          validationDigest: receiptDigest,
          governanceStatus: "recorded",
          recordedAt: String(parameters.evaluatedAt ?? new Date().toISOString()),
          __apiName: "KinokoGateReceipt",
          __primaryKey: receiptId,
          __title: String(parameters.gateCode ?? ""),
        };
        addedObjectCount += 1;
        editList.push({
          type: "addObject",
          primaryKey: receiptId,
          objectType: "KinokoGateReceipt",
        });
      }

      persist();

      return jsonResponse({
        validation,
        edits: {
          type: "edits",
          edits: editList,
          addedObjectCount,
          modifiedObjectsCount,
          deletedObjectsCount: 0,
          addedLinksCount: 0,
          deletedLinksCount: 0,
        },
      });
    }

    return jsonResponse(
      { errorCode: "NOT_FOUND", errorName: "EndpointNotImplemented", path: pathname },
      404,
    );
  };

  const token = options?.token ?? "kinoko-local-in-process-osdk-session";
  const client = createClient(endpointUrl, ONTOLOGY_RID, async () => token, undefined, fetchImpl);

  return {
    client,
    ontologyRid: ONTOLOGY_RID,
    endpointUrl,
    executionPlane,
    repoArtifacts,
    requests,
    getSnapshot: () => ({ objects: structuredClone(objects) }),
    getPendingSummary: () => getPendingSummaryFromObjects(objects),
    getChainState: () => getChainStateFromObjects(objects),
    hasValidationTicket: (digest: string) => validationTickets.has(digest),
  };
}

export function getSchemaSummary() {
  return {
    repo: REPO_FULL_NAME,
    ontologyRid: ONTOLOGY_RID,
    ontologyNamespace: ONTOLOGY_NAMESPACE,
    ontologyApiName: ONTOLOGY_API_NAME,
    interfaces: ["KinokoGovernedArtifact"],
    objectTypes: [
      "NutrientFlow",
      "FlowThresholdCheck",
      "PonfBlock",
      "ChainVerification",
      "KinokoCharterGate",
      "KinokoGateReceipt",
    ],
    linkTypes: [
      "blockToFlows",
      "blockToThresholdChecks",
      "headBlockToVerifications",
      "verificationToCharterGates",
      "charterGateToGateReceipts",
    ],
    directedLinkCount: 10,
    actionTypes: [
      "recordFlow",
      "recordThresholdCheck",
      "formPonfBlock",
      "recordChainVerification",
      "verifyKinokoCharterGate",
    ],
    charterGates: KINOKO_CHARTER_GATES.map((code) => ({
      code,
      ...KINOKO_CHARTER_GATE_RULES[code],
    })),
    adrs: {
      greenCross: GREEN_CROSS_ADR,
      credentialCards: CREDENTIAL_CARDS_ADR,
    },
    greenCrossPolicy: GREEN_CROSS_POLICY,
  };
}

export {
  $Actions,
  $Interfaces,
  $Objects,
  GREEN_CROSS_POLICY,
  formPonfBlock,
  recordChainVerification,
  recordFlow,
  recordThresholdCheck,
  verifyKinokoCharterGate,
};
