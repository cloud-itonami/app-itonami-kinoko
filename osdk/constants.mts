export const REPO_FULL_NAME = "cloud-itonami/app-itonami-kinoko" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.cloud-itonami-kinoko-v1" as const;
export const ONTOLOGY_NAMESPACE = "cloud.itonami.kinoko" as const;
export const ONTOLOGY_API_NAME = "cloudItonamiKinoko" as const;
export const ONTOLOGY_DISPLAY_NAME = "Kinoko PoNF Consensus Ontology" as const;

export const KINOKO_ACTOR_DID = "did:web:kinoko.itonami.cloud" as const;
export const KINOKO_ACTOR_ID = "kinoko" as const;
export const KINOKO_ACTOR_NANOID = "k1n0k001" as const;
export const KINOKO_ACTOR_GLYPH = "茸" as const;
export const KINOKO_APP_ID = "cloud.itonami.kinoko" as const;
export const KINOKO_STORE_ID = "network.itonami.kinoko" as const;
export const KINOKO_STORAGE_KEY = "itonami.kinoko.v1" as const;

export const MAX_FLOW_AMOUNT = 1_000_000_000_000 as const;

export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const GREEN_CROSS_POLICY = {
  adr: GREEN_CROSS_ADR,
  credentialCardsAdr: CREDENTIAL_CARDS_ADR,
  failClosed: true,
  egressPermittedByDefault: false,
  zeroUnreviewedFallback: true,
  credentialStoragePlane: "host-or-vm-keystore-only",
  credentialsNeverInPromptsOrLogs: true,
  reservedYataversePort: RESERVED_YATAVERSE_PORT,
  port8788Touched: false,
  allowedOrgs: ["kotoba-lang", "com-junkawasaki", "cloud-itonami", "network-awai"] as const,
  excludedOrgs: ["mithril-lang"] as const,
  excludedRepos: ["kotoba-lang/hikari-baito-ludo"] as const,
} as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const EXECUTION_PLANES = ["awai-vm-linux", "21mbp-node24"] as const;
export type ExecutionPlane = (typeof EXECUTION_PLANES)[number];

export const GOVERNANCE_STATUSES = ["admitted", "passed", "recorded", "blocked"] as const;
export type GovernanceStatus = (typeof GOVERNANCE_STATUSES)[number];

export const FLOW_STATUSES = ["pending", "sealed"] as const;
export type FlowStatus = (typeof FLOW_STATUSES)[number];

export const GATE_VERDICTS = ["passed", "rejected"] as const;
export type GateVerdict = (typeof GATE_VERDICTS)[number];

export const KINOKO_CHARTER_GATES = ["KN1", "KN2", "KN3", "KN4", "KN5", "KN6", "KN7"] as const;
export type KinokoCharterGateCode = (typeof KINOKO_CHARTER_GATES)[number];

export const KINOKO_CHARTER_GATE_RULES: Record<
  KinokoCharterGateCode,
  {
    readonly title: string;
    readonly adr: string;
    readonly invariant: string;
  }
> = {
  KN1: {
    title: "Nutrient Flow Input Validation & Idempotent Registration",
    adr: "AWAI-3079",
    invariant:
      "Every NutrientFlow requires non-empty flowId and contributor, finite positive amount > 0, canonical flowRkey, and idempotent alreadyExists parity.",
  },
  KN2: {
    title: "Causal PoNF Block Ordering, Threshold Gate & Hash-Chain Integrity",
    adr: "AWAI-3079",
    invariant:
      "PonfBlock formation requires pending flow total >= positive threshold, contiguous height (prev.height + 1 or 0), exact prevHash chaining, and deterministic SHA-256 blockPreimage hash over sorted flows.",
  },
  KN3: {
    title: "Integer & Bounded Invariant Checks",
    adr: "AWAI-3079",
    invariant:
      "Block height (>= 0), flowCount (>= 1), pendingCount (>= 0), chainLength (>= 0), and brokenAtHeight (-1 or >= 0) must be integers; amounts and thresholds must be finite positive numbers within [0, 1e12].",
  },
  KN4: {
    title: "Deterministic PoNF Domain Parity",
    adr: "AWAI-3079",
    invariant:
      "OSDK NutrientFlow, FlowThresholdCheck, PonfBlock, and ChainVerification verify exact functional and SHA-256 tamper-detection parity directly against src/domain/index.ts.",
  },
  KN5: {
    title: "Green-Cross Security Zero-Egress & Strict CSP Boundary",
    adr: GREEN_CROSS_ADR,
    invariant:
      "Fail-closed ADR-2608130100 policy: egressPermitted=false, descriptor operations: [] and workers: [], strict CSP, static host-info.js without IPC, read-only allow-awai-host-info capability, and vendor/PINS.json integrity.",
  },
  KN6: {
    title: "Credential Cards Keystore Isolation",
    adr: CREDENTIAL_CARDS_ADR,
    invariant:
      "ADR-0093 keystore-only policy: secrets and tokens never appear in OSDK object properties, action parameters, prompts, or receipts.",
  },
  KN7: {
    title: "Control-Plane Hygiene, Port 8788 Isolation & Deterministic SDK Manifest",
    adr: "AWAI-4352",
    invariant:
      "Reserved Yataverse port 8788 is never contacted or bound (port8788Touched=false), *.gftd.*/excluded orgs fail closed, zero .sh/.mjs with pnpm@10.17.1, and deterministic SDK manifest parity.",
  },
};

export const KINOKO_EXPECTED_COLLECTIONS = [
  "cloud.itonami.apps.kinoko.block",
  "cloud.itonami.apps.kinoko.flow",
] as const;

export const KINOKO_EXPECTED_CSP_PREFIX =
  "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src ipc: http://ipc.localhost" as const;
