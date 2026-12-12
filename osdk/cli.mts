import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CREDENTIAL_CARDS_ADR,
  GREEN_CROSS_ADR,
  GREEN_CROSS_POLICY,
  KINOKO_CHARTER_GATES,
  RESERVED_YATAVERSE_PORT,
} from "./constants.mts";
import {
  $Objects,
  createKinokoOsdkRuntime,
  getSchemaSummary,
  verifyDomainPonfParity,
} from "./runtime.mts";

function parseArgs(argv: readonly string[]): {
  command: string;
  flags: Record<string, string | boolean>;
} {
  const [command = "validate", ...rest] = argv;
  const flags: Record<string, string | boolean> = {};
  for (let i = 0; i < rest.length; i += 1) {
    const token = rest[i];
    if (token.startsWith("--")) {
      const key = token.slice(2);
      const next = rest[i + 1];
      if (next && !next.startsWith("--")) {
        flags[key] = next;
        i += 1;
      } else {
        flags[key] = true;
      }
    }
  }
  return { command, flags };
}

export async function runValidate() {
  const runtime = createKinokoOsdkRuntime();
  const artifacts = runtime.repoArtifacts;

  const flows = await runtime.client($Objects.NutrientFlow).fetchPage({ $pageSize: 50 });
  const checks = await runtime.client($Objects.FlowThresholdCheck).fetchPage({ $pageSize: 50 });
  const blocks = await runtime.client($Objects.PonfBlock).fetchPage({ $pageSize: 50 });
  const verifications = await runtime
    .client($Objects.ChainVerification)
    .fetchPage({ $pageSize: 50 });
  const gates = await runtime.client($Objects.KinokoCharterGate).fetchPage({ $pageSize: 50 });
  const receipts = await runtime.client($Objects.KinokoGateReceipt).fetchPage({ $pageSize: 50 });

  const seedVerification = verifications.data[0];
  const linkedGates = seedVerification
    ? await runtime
        .client($Objects.ChainVerification)
        .where({ verificationId: { $eq: seedVerification.verificationId } })
        .pivotTo("charterGates")
        .fetchPage({ $pageSize: 50 })
    : { data: [] };

  const allGatesPassed =
    linkedGates.data.length === KINOKO_CHARTER_GATES.length &&
    linkedGates.data.every((g) => g.verdict === "passed" && g.egressPermitted === false);

  const chainState = runtime.getChainState();
  const parityCheck = await verifyDomainPonfParity(artifacts.repoRoot);
  const domainParityOk = parityCheck.distAvailable ? parityCheck.parity : false;

  const ok =
    artifacts.errors.length === 0 &&
    flows.data.length >= 3 &&
    checks.data.length >= 1 &&
    blocks.data.length >= 1 &&
    verifications.data.length >= 1 &&
    gates.data.length === KINOKO_CHARTER_GATES.length &&
    receipts.data.length === KINOKO_CHARTER_GATES.length &&
    chainState.ok &&
    allGatesPassed &&
    domainParityOk;

  return {
    ok,
    command: "validate",
    executionPlane: runtime.executionPlane,
    schema: getSchemaSummary(),
    counts: {
      nutrientFlows: flows.data.length,
      flowThresholdChecks: checks.data.length,
      ponfBlocks: blocks.data.length,
      chainVerifications: verifications.data.length,
      kinokoCharterGates: gates.data.length,
      kinokoGateReceipts: receipts.data.length,
    },
    chainState,
    domainParity: {
      distAvailable: parityCheck.distAvailable,
      parity: domainParityOk,
      chainLength: parityCheck.chainLength,
      headHash: parityCheck.headHash,
      checks: parityCheck.checks,
    },
    guardrails: {
      greenCrossAdr: GREEN_CROSS_ADR,
      egressPermitted: false,
      credentialCardsAdr: CREDENTIAL_CARDS_ADR,
      credentialStoragePlane: GREEN_CROSS_POLICY.credentialStoragePlane,
      reservedYataversePort: RESERVED_YATAVERSE_PORT,
      port8788Touched: false,
    },
    repoInvariants: {
      readmeEdnValid: artifacts.readmeEdnValid,
      kotodamaValid: artifacts.kotodamaValid,
      vendorPinsValid: artifacts.vendorPinsValid,
      vendorPinCount: artifacts.vendorPinCount,
      strictCspValid: artifacts.strictCspValid,
      hostInfoNoIpcValid: artifacts.hostInfoNoIpcValid,
      tauriReadOnlyCapValid: artifacts.tauriReadOnlyCapValid,
      collectionsValid: artifacts.collectionsValid,
      pnpmOnlyValid: artifacts.pnpmOnlyValid,
      allCharterGatesPassed: allGatesPassed,
    },
    sdkManifest: artifacts.sdkManifest,
    errors: artifacts.errors,
  };
}

export async function runInspect() {
  const runtime = createKinokoOsdkRuntime();
  const snapshot = runtime.getSnapshot();
  const flows = Object.values(snapshot.objects.NutrientFlow).map((f) => ({
    flowId: f.flowId,
    contributor: f.contributor,
    amount: f.amount,
    flowStatus: f.flowStatus,
    blockId: f.blockId,
  }));
  const checks = Object.values(snapshot.objects.FlowThresholdCheck).map((c) => ({
    checkId: c.checkId,
    threshold: c.threshold,
    pendingTotal: c.pendingTotal,
    reached: c.reached,
    blockId: c.blockId,
  }));
  const blocks = Object.values(snapshot.objects.PonfBlock).map((b) => ({
    blockId: b.blockId,
    height: b.height,
    total: b.total,
    flowCount: b.flowCount,
    hash: b.hash,
  }));
  const verifications = Object.values(snapshot.objects.ChainVerification).map((v) => ({
    verificationId: v.verificationId,
    headBlockId: v.headBlockId,
    chainLength: v.chainLength,
    chainOk: v.chainOk,
  }));
  const gates = Object.values(snapshot.objects.KinokoCharterGate).map((g) => ({
    gateCode: g.gateCode,
    verdict: g.verdict,
    adrReference: g.adrReference,
  }));

  return {
    ok: runtime.repoArtifacts.errors.length === 0,
    command: "inspect",
    executionPlane: runtime.executionPlane,
    ontology: getSchemaSummary(),
    ponf: {
      flowCount: flows.length,
      thresholdCheckCount: checks.length,
      blockCount: blocks.length,
      verificationCount: verifications.length,
      pendingSummary: runtime.getPendingSummary(),
      chainState: runtime.getChainState(),
      flows,
      checks,
      blocks,
      verifications,
    },
    charterGates: gates,
    sdkManifest: runtime.repoArtifacts.sdkManifest,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { command } = parseArgs(process.argv.slice(2));
  let output: Record<string, unknown>;
  if (command === "validate") {
    output = await runValidate();
  } else if (command === "inspect") {
    output = await runInspect();
  } else {
    console.error(`Unknown command: ${command}. Expected validate | inspect`);
    process.exit(1);
  }
  console.log(JSON.stringify(output, null, 2));
  if (output.ok !== true) {
    process.exit(1);
  }
}
