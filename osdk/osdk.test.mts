import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, it } from "node:test";
import {
  CREDENTIAL_CARDS_ADR,
  GREEN_CROSS_ADR,
  KINOKO_CHARTER_GATES,
  KINOKO_STORAGE_KEY,
  ONTOLOGY_API_NAME,
  ONTOLOGY_NAMESPACE,
  ONTOLOGY_RID,
  RESERVED_YATAVERSE_PORT,
} from "./constants.mts";
import { runInspect, runValidate } from "./cli.mts";
import {
  $Objects,
  assertSafeEndpoint,
  blockRkey,
  blockUri,
  computeActionDigest,
  computeBlockHash,
  createKinokoOsdkRuntime,
  flowRkey,
  flowUri,
  formPonfBlock,
  getSchemaSummary,
  recordChainVerification,
  recordFlow,
  recordThresholdCheck,
  verifyDomainPonfParity,
  verifyKinokoCharterGate,
} from "./runtime.mts";

const osdkDir = import.meta.dirname;
const repoRoot = resolve(osdkDir, "..");

describe("Kinoko Palantir OSDK Ontology & Runtime", () => {
  it("matches generated ontology metadata and deterministic SDK manifest", () => {
    const manifest = JSON.parse(readFileSync(join(osdkDir, "sdk-manifest.json"), "utf8")) as {
      ontologyRid: string;
      ontologyApiName: string;
      ontologySha256: string;
      ontologyMetadataSha256: string;
      sdkTreeSha256: string;
      sdkSha256: string;
      fileCount: number;
      files: Array<{ path: string; sha256: string }>;
    };
    const schema = getSchemaSummary();

    assert.equal(manifest.ontologyRid, ONTOLOGY_RID);
    assert.equal(manifest.ontologyApiName, ONTOLOGY_API_NAME);
    assert.equal(schema.ontologyNamespace, ONTOLOGY_NAMESPACE);
    assert.equal(manifest.fileCount, manifest.files.length);
    assert.equal(manifest.fileCount, 19);
    assert.match(manifest.ontologySha256, /^[0-9a-f]{64}$/);
    assert.match(manifest.sdkTreeSha256, /^[0-9a-f]{64}$/);
    assert.match(manifest.sdkSha256, /^[0-9a-f]{64}$/);

    assert.equal(schema.interfaces.length, 1);
    assert.deepEqual(schema.interfaces, ["KinokoGovernedArtifact"]);
    assert.equal(schema.objectTypes.length, 6);
    assert.equal(schema.linkTypes.length, 5);
    assert.equal(schema.directedLinkCount, 10);
    assert.equal(schema.actionTypes.length, 5);
    assert.equal(schema.charterGates.length, 7);
    assert.equal(schema.adrs.greenCross, GREEN_CROSS_ADR);
    assert.equal(schema.adrs.credentialCards, CREDENTIAL_CARDS_ADR);
    assert.equal(schema.greenCrossPolicy.reservedYataversePort, RESERVED_YATAVERSE_PORT);
    assert.equal(schema.greenCrossPolicy.port8788Touched, false);
  });

  it("loads seeded PoNF objects and traverses all 5 OSDK links via pivotTo", async () => {
    const runtime = createKinokoOsdkRuntime({ repoRoot });
    assert.equal(runtime.repoArtifacts.errors.length, 0);

    const flows = await runtime.client($Objects.NutrientFlow).fetchPage({ $pageSize: 20 });
    assert.equal(flows.data.length, 3);

    // 1. PonfBlock -> NutrientFlow (flows)
    const flowsInGenesis = await runtime
      .client($Objects.PonfBlock)
      .where({ blockId: { $eq: "block-kinoko-seed-000" } })
      .pivotTo("flows")
      .fetchPage({ $pageSize: 20 });
    assert.equal(flowsInGenesis.data.length, 2);

    // 2. PonfBlock -> FlowThresholdCheck (thresholdChecks)
    const checksInGenesis = await runtime
      .client($Objects.PonfBlock)
      .where({ blockId: { $eq: "block-kinoko-seed-000" } })
      .pivotTo("thresholdChecks")
      .fetchPage({ $pageSize: 20 });
    assert.equal(checksInGenesis.data.length, 1);
    assert.equal(checksInGenesis.data[0].checkId, "check-kinoko-seed-001");

    // 3. PonfBlock -> ChainVerification (chainVerifications)
    const verificationsFromHead = await runtime
      .client($Objects.PonfBlock)
      .where({ blockId: { $eq: "block-kinoko-seed-000" } })
      .pivotTo("chainVerifications")
      .fetchPage({ $pageSize: 20 });
    assert.equal(verificationsFromHead.data.length, 1);
    assert.equal(verificationsFromHead.data[0].verificationId, "verify-kinoko-seed-001");

    // 4. ChainVerification -> KinokoCharterGate (charterGates)
    const linkedGates = await runtime
      .client($Objects.ChainVerification)
      .where({ verificationId: { $eq: "verify-kinoko-seed-001" } })
      .pivotTo("charterGates")
      .fetchPage({ $pageSize: 20 });
    assert.equal(linkedGates.data.length, KINOKO_CHARTER_GATES.length);

    // 5. KinokoCharterGate -> KinokoGateReceipt (gateReceipts)
    const linkedReceipts = await runtime
      .client($Objects.KinokoCharterGate)
      .where({ gateId: { $eq: "gate-kinoko-kn1" } })
      .pivotTo("gateReceipts")
      .fetchPage({ $pageSize: 20 });
    assert.equal(linkedReceipts.data.length, 1);
  });

  it("executes VALIDATE_ONLY -> VALIDATE_AND_EXECUTE across all 5 actions with KN1-KN4 parity", async () => {
    const runtime = createKinokoOsdkRuntime({ repoRoot });
    const now = "2026-12-12T06:00:00.000Z";

    // Seed starts with 1 pending flow (flow-kinoko-seed-003, amount=4)
    assert.equal(runtime.getPendingSummary().pendingTotal, 4);
    assert.equal(runtime.getPendingSummary().pendingCount, 1);

    // 1. recordFlow (brings pending total from 4 to 7 across 2 flows)
    const flId = "flow-cycle50-01";
    const flCore = {
      flowId: flId,
      flowUri: flowUri(flId),
      flowRkey: flowRkey(flId),
      contributor: "kabi",
      amount: 3,
      flowStatus: "pending" as const,
      blockId: "",
      localOnlyStorageKey: KINOKO_STORAGE_KEY,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      recordedAt: now,
      createdAt: now,
    };
    const flDigest = computeActionDigest("record-flow", flCore);
    const flVal = await runtime
      .client(recordFlow)
      .applyAction(
        { ...flCore, executionMode: "VALIDATE_ONLY", validationDigest: flDigest },
        { $validateOnly: true },
      );
    assert.equal(flVal.result, "VALID");
    assert.equal(runtime.hasValidationTicket(flDigest), true);

    await runtime
      .client(recordFlow)
      .applyAction(
        { ...flCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: flDigest },
        { $returnEdits: true },
      );

    // 2. recordThresholdCheck (threshold=5 <= pendingTotal=7, reached=true)
    const pendingBeforeBlock = runtime.getPendingSummary();
    assert.equal(pendingBeforeBlock.pendingCount, 2);
    assert.equal(pendingBeforeBlock.pendingTotal, 7);

    const chkId = "check-cycle50-01";
    const chkCore = {
      checkId: chkId,
      threshold: 5,
      pendingTotal: pendingBeforeBlock.pendingTotal,
      pendingCount: pendingBeforeBlock.pendingCount,
      reached: true,
      blockId: "",
      egressPermitted: false,
      governanceStatus: "recorded" as const,
      checkedAt: now,
      createdAt: now,
    };
    const chkDigest = computeActionDigest("record-threshold-check", chkCore);
    const chkVal = await runtime
      .client(recordThresholdCheck)
      .applyAction(
        { ...chkCore, executionMode: "VALIDATE_ONLY", validationDigest: chkDigest },
        { $validateOnly: true },
      );
    assert.equal(chkVal.result, "VALID");

    await runtime
      .client(recordThresholdCheck)
      .applyAction(
        { ...chkCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: chkDigest },
        { $returnEdits: true },
      );

    // 3. formPonfBlock (height=1 chained to genesis hash, sealing both pending flows)
    const prevChain = runtime.getChainState();
    assert.equal(prevChain.ok, true);
    assert.equal(prevChain.length, 1);

    const blkId = "block-cycle50-01";
    const blkHash = computeBlockHash(
      { blockId: blkId, height: 1, prevHash: prevChain.headHash, threshold: 5 },
      pendingBeforeBlock.flows,
    );
    const blkCore = {
      blockId: blkId,
      blockUri: blockUri(1),
      blockRkey: blockRkey(1),
      height: 1,
      prevHash: prevChain.headHash,
      hash: blkHash,
      threshold: 5,
      total: pendingBeforeBlock.pendingTotal,
      flowCount: pendingBeforeBlock.pendingCount,
      flowIdsJson: JSON.stringify(pendingBeforeBlock.flowIds),
      egressPermitted: false,
      governanceStatus: "recorded" as const,
      formedAt: now,
      createdAt: now,
    };
    const blkDigest = computeActionDigest("form-ponf-block", blkCore);
    const blkVal = await runtime
      .client(formPonfBlock)
      .applyAction(
        { ...blkCore, executionMode: "VALIDATE_ONLY", validationDigest: blkDigest },
        { $validateOnly: true },
      );
    assert.equal(blkVal.result, "VALID");

    await runtime
      .client(formPonfBlock)
      .applyAction(
        { ...blkCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: blkDigest },
        { $returnEdits: true },
      );

    // Verify flows sealed and threshold check linked to block-cycle50-01
    assert.equal(runtime.getPendingSummary().pendingCount, 0);
    const sealedFlows = await runtime
      .client($Objects.PonfBlock)
      .where({ blockId: { $eq: blkId } })
      .pivotTo("flows")
      .fetchPage({ $pageSize: 10 });
    assert.equal(sealedFlows.data.length, 2);

    const linkedChecks = await runtime
      .client($Objects.PonfBlock)
      .where({ blockId: { $eq: blkId } })
      .pivotTo("thresholdChecks")
      .fetchPage({ $pageSize: 10 });
    assert.equal(linkedChecks.data.length, 1);
    assert.equal(linkedChecks.data[0].checkId, chkId);

    // 4. recordChainVerification over the 2-block chain
    const parityCheck = await verifyDomainPonfParity(repoRoot);
    assert.equal(parityCheck.distAvailable, true);
    assert.equal(parityCheck.parity, true);

    const postChain = runtime.getChainState();
    assert.equal(postChain.ok, true);
    assert.equal(postChain.length, 2);
    assert.equal(postChain.headBlockId, blkId);
    assert.equal(postChain.headHash, blkHash);

    const verId = "verify-cycle50-01";
    const verCore = {
      verificationId: verId,
      headBlockId: postChain.headBlockId,
      headHash: postChain.headHash,
      chainLength: postChain.length,
      chainOk: true,
      brokenAtHeight: -1,
      domainParityVerified: true,
      executionPlane: "awai-vm-linux" as const,
      egressPermitted: false,
      governanceStatus: "passed" as const,
      verifiedAt: now,
      createdAt: now,
    };
    const verDigest = computeActionDigest("record-chain-verification", verCore);
    const verVal = await runtime
      .client(recordChainVerification)
      .applyAction(
        { ...verCore, executionMode: "VALIDATE_ONLY", validationDigest: verDigest },
        { $validateOnly: true },
      );
    assert.equal(verVal.result, "VALID");

    await runtime
      .client(recordChainVerification)
      .applyAction(
        { ...verCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: verDigest },
        { $returnEdits: true },
      );

    // 5. verifyKinokoCharterGate (emits linked KinokoGateReceipt)
    const gateCore = {
      gateId: "gate-cycle50-kn4",
      verificationId: verId,
      gateCode: "KN4" as const,
      gateTitle: "Deterministic PoNF Domain Parity",
      adrReference: "AWAI-3079",
      invariantSummary:
        "Verified 2-block PoNF hash chain and tamper-detection parity against src/domain/index.ts.",
      verdict: "passed" as const,
      failureReason: "",
      executionPlane: "awai-vm-linux" as const,
      egressPermitted: false,
      governanceStatus: "passed" as const,
      evaluatedAt: now,
    };
    const gateDigest = computeActionDigest("verify-kinoko-charter-gate", gateCore);
    const gateVal = await runtime
      .client(verifyKinokoCharterGate)
      .applyAction(
        { ...gateCore, executionMode: "VALIDATE_ONLY", validationDigest: gateDigest },
        { $validateOnly: true },
      );
    assert.equal(gateVal.result, "VALID");

    await runtime
      .client(verifyKinokoCharterGate)
      .applyAction(
        { ...gateCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: gateDigest },
        { $returnEdits: true },
      );

    const emittedReceipts = await runtime
      .client($Objects.KinokoCharterGate)
      .where({ gateId: { $eq: "gate-cycle50-kn4" } })
      .pivotTo("gateReceipts")
      .fetchPage({ $pageSize: 10 });
    assert.equal(emittedReceipts.data.length, 1);
    assert.equal(emittedReceipts.data[0].dryRunDigest, gateDigest);
  });

  it("fails closed when VALIDATE_AND_EXECUTE skips VALIDATE_ONLY admission", async () => {
    const runtime = createKinokoOsdkRuntime({ repoRoot });
    const now = "2026-12-12T02:00:00.000Z";
    const flId = "flow-skip-validate";
    const core = {
      flowId: flId,
      flowUri: flowUri(flId),
      flowRkey: flowRkey(flId),
      contributor: "kabi",
      amount: 2,
      flowStatus: "pending" as const,
      blockId: "",
      localOnlyStorageKey: KINOKO_STORAGE_KEY,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      recordedAt: now,
      createdAt: now,
    };
    const digest = computeActionDigest("record-flow", core);
    await assert.rejects(
      async () =>
        runtime
          .client(recordFlow)
          .applyAction(
            { ...core, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: digest },
            { $returnEdits: true },
          ),
      /ActionValidationError|INVALID|MISSING_VALIDATE_ONLY_TICKET/i,
    );
    assert.equal(runtime.getSnapshot().objects.NutrientFlow[flId], undefined);
  });

  it("enforces KN1 (duplicate/amount), KN2 (threshold/prevHash/hash), KN3 (integer/bounds), and KN4 (chain parity) fail-closed", async () => {
    const runtime = createKinokoOsdkRuntime({ repoRoot });
    const now = "2026-12-12T03:00:00.000Z";

    // KN1: duplicate flowId and non-positive amount rejected
    const dupId = "flow-kinoko-seed-001";
    const dupCore = {
      flowId: dupId,
      flowUri: flowUri(dupId),
      flowRkey: flowRkey(dupId),
      contributor: "kabi",
      amount: 0,
      flowStatus: "pending" as const,
      blockId: "",
      localOnlyStorageKey: KINOKO_STORAGE_KEY,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      recordedAt: now,
      createdAt: now,
    };
    const dupVal = await runtime
      .client(recordFlow)
      .applyAction(
        {
          ...dupCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("record-flow", dupCore),
        },
        { $validateOnly: true },
      );
    assert.equal(dupVal.result, "INVALID");
    assert.ok(
      dupVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KN1_FLOW_ALREADY_EXISTS"),
      ),
    );
    assert.ok(
      dupVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KN3_AMOUNT_OUT_OF_RANGE"),
      ),
    );

    // KN2 + KN3: block below threshold (pendingTotal=4 < threshold=10) and bad height/hash rejected
    const badBlkId = "block-below-threshold";
    const badBlkCore = {
      blockId: badBlkId,
      blockUri: blockUri(5),
      blockRkey: blockRkey(5),
      height: 5,
      prevHash: "0000000000000000",
      hash: "deadbeef",
      threshold: 10,
      total: 4,
      flowCount: 1,
      flowIdsJson: JSON.stringify(["flow-kinoko-seed-003"]),
      egressPermitted: false,
      governanceStatus: "recorded" as const,
      formedAt: now,
      createdAt: now,
    };
    const badBlkVal = await runtime
      .client(formPonfBlock)
      .applyAction(
        {
          ...badBlkCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("form-ponf-block", badBlkCore),
        },
        { $validateOnly: true },
      );
    assert.equal(badBlkVal.result, "INVALID");
    assert.ok(
      badBlkVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KN2_BELOW_THRESHOLD"),
      ),
    );
    assert.ok(
      badBlkVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KN2_HEIGHT_MISMATCH"),
      ),
    );
    assert.ok(
      badBlkVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KN2_PREV_HASH_MISMATCH"),
      ),
    );
    assert.ok(
      badBlkVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KN2_BLOCK_HASH_MISMATCH"),
      ),
    );

    // KN4: forged chain verification rejected
    const forgedVerCore = {
      verificationId: "verify-forged-length",
      headBlockId: "block-kinoko-seed-000",
      headHash: "forged-hash",
      chainLength: 99,
      chainOk: true,
      brokenAtHeight: -1,
      domainParityVerified: true,
      executionPlane: "awai-vm-linux" as const,
      egressPermitted: false,
      governanceStatus: "passed" as const,
      verifiedAt: now,
      createdAt: now,
    };
    const forgedVerVal = await runtime
      .client(recordChainVerification)
      .applyAction(
        {
          ...forgedVerCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("record-chain-verification", forgedVerCore),
        },
        { $validateOnly: true },
      );
    assert.equal(forgedVerVal.result, "INVALID");
    assert.ok(
      forgedVerVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KN4_CHAIN_VERIFICATION_MISMATCH"),
      ),
    );
  });

  it("enforces KN5 (ADR-2608130100 egress), KN6 (ADR-0093 secrets), and KN7 (Port 8788 / scope) fail-closed", async () => {
    assert.throws(
      () => assertSafeEndpoint("http://127.0.0.1:8788"),
      /PORT_8788_ISOLATION_VIOLATION/,
    );
    assert.throws(
      () => assertSafeEndpoint("http://localhost:8788"),
      /PORT_8788_ISOLATION_VIOLATION/,
    );
    assert.throws(
      () => assertSafeEndpoint("http://host.lima.internal:8788"),
      /PORT_8788_ISOLATION_VIOLATION/,
    );
    assert.throws(
      () => assertSafeEndpoint("https://api.gftd.co.jp"),
      /SCOPE_VIOLATION_GFTD_HOST/,
    );
    assert.throws(
      () => assertSafeEndpoint("https://external.example.com"),
      /ADR_2608130100_EGRESS_DENIED/,
    );

    const runtime = createKinokoOsdkRuntime({ repoRoot });
    const now = "2026-12-12T04:00:00.000Z";

    // KN5: egressPermitted=true rejected
    const egressId = "flow-egress-blocked";
    const egressCore = {
      flowId: egressId,
      flowUri: flowUri(egressId),
      flowRkey: flowRkey(egressId),
      contributor: "kabi",
      amount: 1,
      flowStatus: "pending" as const,
      blockId: "",
      localOnlyStorageKey: KINOKO_STORAGE_KEY,
      egressPermitted: true,
      governanceStatus: "admitted" as const,
      recordedAt: now,
      createdAt: now,
    };
    const egressVal = await runtime
      .client(recordFlow)
      .applyAction(
        {
          ...egressCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("record-flow", egressCore),
        },
        { $validateOnly: true },
      );
    assert.equal(egressVal.result, "INVALID");
    assert.ok(
      egressVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KN5_ADR_2608130100_EGRESS_FORBIDDEN"),
      ),
    );

    // KN6: secret token leak rejected
    const syntheticToken = ["ghp", "1234567890abcdefghij1234567890"].join("_");
    const leakId = "flow-secret-leak";
    const leakCore = {
      flowId: leakId,
      flowUri: flowUri(leakId),
      flowRkey: flowRkey(leakId),
      contributor: `leaked-${syntheticToken}`,
      amount: 1,
      flowStatus: "pending" as const,
      blockId: "",
      localOnlyStorageKey: KINOKO_STORAGE_KEY,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      recordedAt: now,
      createdAt: now,
    };
    const leakVal = await runtime
      .client(recordFlow)
      .applyAction(
        {
          ...leakCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("record-flow", leakCore),
        },
        { $validateOnly: true },
      );
    assert.equal(leakVal.result, "INVALID");
    assert.ok(
      leakVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KN6_ADR_0093_CREDENTIAL_LEAK"),
      ),
    );

    // KN7: port 8788 reference rejected
    const portId = "flow-port-8788";
    const portCore = {
      flowId: portId,
      flowUri: flowUri(portId),
      flowRkey: flowRkey(portId),
      contributor: "http://127.0.0.1:8788/api/v2/ontologies",
      amount: 1,
      flowStatus: "pending" as const,
      blockId: "",
      localOnlyStorageKey: KINOKO_STORAGE_KEY,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      recordedAt: now,
      createdAt: now,
    };
    const portVal = await runtime
      .client(recordFlow)
      .applyAction(
        {
          ...portCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("record-flow", portCore),
        },
        { $validateOnly: true },
      );
    assert.equal(portVal.result, "INVALID");
    assert.ok(
      portVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KN7_PORT_8788_ISOLATION_VIOLATION"),
      ),
    );
  });

  it("runs CLI validate and inspect cleanly", async () => {
    const valOut = await runValidate();
    assert.equal(valOut.ok, true);
    assert.equal(valOut.counts.nutrientFlows, 3);
    assert.equal(valOut.counts.flowThresholdChecks, 1);
    assert.equal(valOut.counts.ponfBlocks, 1);
    assert.equal(valOut.counts.chainVerifications, 1);
    assert.equal(valOut.counts.kinokoCharterGates, 7);
    assert.equal(valOut.counts.kinokoGateReceipts, 7);
    assert.equal(valOut.chainState.ok, true);
    assert.equal(valOut.domainParity.parity, true);
    assert.equal(valOut.domainParity.chainLength, 2);
    assert.equal(valOut.guardrails.port8788Touched, false);
    assert.equal(valOut.repoInvariants.allCharterGatesPassed, true);

    const inspectOut = await runInspect();
    assert.equal(inspectOut.ok, true);
    assert.equal(inspectOut.ponf.flowCount, 3);
    assert.equal(inspectOut.ponf.thresholdCheckCount, 1);
    assert.equal(inspectOut.ponf.blockCount, 1);
    assert.equal(inspectOut.ponf.verificationCount, 1);
    assert.equal(inspectOut.charterGates.length, 7);
  });
});
