import {
  defineCreateObjectAction,
  defineInterface,
  defineLink,
  defineObject,
  defineSharedPropertyType,
} from "@osdk/maker";
import {
  EXECUTION_MODES,
  EXECUTION_PLANES,
  FLOW_STATUSES,
  GATE_VERDICTS,
  GOVERNANCE_STATUSES,
  KINOKO_CHARTER_GATES,
} from "./constants.mts";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const dbl = () => ({ type: "double" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const requiredStr = () => ({ customParameterType: "string" as const, required: true });
const requiredInt = () => ({ customParameterType: "integer" as const, required: true });
const requiredDbl = () => ({ customParameterType: "double" as const, required: true });
const requiredBool = () => ({ customParameterType: "boolean" as const, required: true });
const requiredTs = () => ({ customParameterType: "timestamp" as const, required: true });
const requiredChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

export const sptValidationDigest = defineSharedPropertyType({
  apiName: "validationDigest",
  displayName: "Validation Digest",
  type: "string",
  description:
    "Canonical SHA-256 digest binding VALIDATE_ONLY admission to VALIDATE_AND_EXECUTE.",
});

export const sptExecutionMode = defineSharedPropertyType({
  apiName: "executionMode",
  displayName: "Execution Mode",
  type: "string",
  description:
    "Palantir OSDK governed execution mode (VALIDATE_ONLY or VALIDATE_AND_EXECUTE).",
});

export const sptEgressPermitted = defineSharedPropertyType({
  apiName: "egressPermitted",
  displayName: "Egress Permitted",
  type: "boolean",
  description:
    "Green-Cross ADR-2608130100 egress flag; defaults to false (fail-closed, zero network egress).",
});

export const sptGovernanceStatus = defineSharedPropertyType({
  apiName: "governanceStatus",
  displayName: "Governance Status",
  type: "string",
  description: "Fail-closed OSDK governance status.",
});

// 1 Interface: KinokoGovernedArtifact
export const kinokoGovernedArtifact = defineInterface({
  apiName: "KinokoGovernedArtifact",
  displayName: "Kinoko Governed Artifact",
  description:
    "Common interface for cloud-itonami/app-itonami-kinoko (Kinoko PoNF) consensus objects governed under charter gates KN1-KN7, Green-Cross (ADR-2608130100), and Credential Cards (ADR-0093).",
  properties: {
    validationDigest: sptValidationDigest,
    executionMode: sptExecutionMode,
    egressPermitted: sptEgressPermitted,
    governanceStatus: sptGovernanceStatus,
  },
});

const interfaceMapping = [
  {
    implements: kinokoGovernedArtifact,
    propertyMapping: [
      { interfaceProperty: "validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

// 1/6: NutrientFlow (cloud.itonami.apps.kinoko.flow)
export const nutrientFlow = defineObject({
  apiName: "NutrientFlow",
  displayName: "Nutrient Flow",
  pluralDisplayName: "Nutrient Flows",
  description:
    "PoNF nutrient-flow contribution (cloud.itonami.apps.kinoko.flow) transitioning from pending to sealed once included in a PonfBlock.",
  primaryKeyPropertyApiName: "flowId",
  titlePropertyApiName: "flowId",
  implementsInterfaces: interfaceMapping,
  properties: {
    flowId: str(),
    flowUri: str(),
    flowRkey: str(),
    contributor: str(),
    amount: dbl(),
    flowStatus: str(),
    blockId: str(),
    localOnlyStorageKey: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    recordedAt: ts(),
    createdAt: ts(),
  },
});

// 2/6: FlowThresholdCheck
export const flowThresholdCheck = defineObject({
  apiName: "FlowThresholdCheck",
  displayName: "Flow Threshold Check",
  pluralDisplayName: "Flow Threshold Checks",
  description:
    "Deterministic PoNF pending-flow threshold check evaluating whether pending NutrientFlow contributions meet or exceed threshold.",
  primaryKeyPropertyApiName: "checkId",
  titlePropertyApiName: "checkId",
  implementsInterfaces: interfaceMapping,
  properties: {
    checkId: str(),
    threshold: dbl(),
    pendingTotal: dbl(),
    pendingCount: int(),
    reached: bool(),
    blockId: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    checkedAt: ts(),
    createdAt: ts(),
  },
});

// 3/6: PonfBlock (cloud.itonami.apps.kinoko.block)
export const ponfBlock = defineObject({
  apiName: "PonfBlock",
  displayName: "PoNF Block",
  pluralDisplayName: "PoNF Blocks",
  description:
    "Fruiting-body PoNF block (cloud.itonami.apps.kinoko.block) sealing all pending flows into a local SHA-256 hash chain.",
  primaryKeyPropertyApiName: "blockId",
  titlePropertyApiName: "blockId",
  implementsInterfaces: interfaceMapping,
  properties: {
    blockId: str(),
    blockUri: str(),
    blockRkey: str(),
    height: int(),
    prevHash: str(),
    hash: str(),
    threshold: dbl(),
    total: dbl(),
    flowCount: int(),
    flowIdsJson: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    formedAt: ts(),
    createdAt: ts(),
  },
});

// 4/6: ChainVerification
export const chainVerification = defineObject({
  apiName: "ChainVerification",
  displayName: "Chain Verification",
  pluralDisplayName: "Chain Verifications",
  description:
    "Height-ordered SHA-256 hash-chain verification snapshot against PonfBlock records and src/domain/index.ts parity.",
  primaryKeyPropertyApiName: "verificationId",
  titlePropertyApiName: "verificationId",
  implementsInterfaces: interfaceMapping,
  properties: {
    verificationId: str(),
    headBlockId: str(),
    headHash: str(),
    chainLength: int(),
    chainOk: bool(),
    brokenAtHeight: int(),
    domainParityVerified: bool(),
    executionPlane: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    verifiedAt: ts(),
    createdAt: ts(),
  },
});

// 5/6: KinokoCharterGate (KN1-KN7)
export const kinokoCharterGate = defineObject({
  apiName: "KinokoCharterGate",
  displayName: "Kinoko Charter Gate",
  pluralDisplayName: "Kinoko Charter Gates",
  description:
    "Fail-closed Kinoko charter gate (KN1-KN7) enforcing flow validation, causal PoNF block hash-chain ordering, integer/bounded invariants, deterministic domain parity, ADR-2608130100 Green-Cross, ADR-0093 Credential Cards, and control-plane hygiene.",
  primaryKeyPropertyApiName: "gateId",
  titlePropertyApiName: "gateCode",
  implementsInterfaces: interfaceMapping,
  properties: {
    gateId: str(),
    verificationId: str(),
    gateCode: str(),
    gateTitle: str(),
    adrReference: str(),
    invariantSummary: str(),
    verdict: str(),
    failureReason: str(),
    executionPlane: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    evaluatedAt: ts(),
  },
});

// 6/6: KinokoGateReceipt
export const kinokoGateReceipt = defineObject({
  apiName: "KinokoGateReceipt",
  displayName: "Kinoko Gate Receipt",
  pluralDisplayName: "Kinoko Gate Receipts",
  description:
    "Verifiable admission and execution receipt for a Kinoko charter gate under VALIDATE_ONLY -> VALIDATE_AND_EXECUTE.",
  primaryKeyPropertyApiName: "receiptId",
  titlePropertyApiName: "gateCode",
  implementsInterfaces: interfaceMapping,
  properties: {
    receiptId: str(),
    gateId: str(),
    gateCode: str(),
    targetId: str(),
    actor: str(),
    executionPlane: str(),
    verdict: str(),
    dryRunDigest: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    recordedAt: ts(),
  },
});

// 5 LinkTypes (10 directed links)
export const linkBlockToFlows = defineLink({
  apiName: "blockToFlows",
  one: {
    object: ponfBlock,
    metadata: {
      apiName: "flows",
      displayName: "Nutrient Flow",
      pluralDisplayName: "Nutrient Flows",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: nutrientFlow,
    metadata: {
      apiName: "ponfBlock",
      displayName: "PoNF Block",
      pluralDisplayName: "PoNF Blocks",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "blockId",
});

export const linkBlockToThresholdChecks = defineLink({
  apiName: "blockToThresholdChecks",
  one: {
    object: ponfBlock,
    metadata: {
      apiName: "thresholdChecks",
      displayName: "Flow Threshold Check",
      pluralDisplayName: "Flow Threshold Checks",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: flowThresholdCheck,
    metadata: {
      apiName: "ponfBlock",
      displayName: "PoNF Block",
      pluralDisplayName: "PoNF Blocks",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "blockId",
});

export const linkHeadBlockToVerifications = defineLink({
  apiName: "headBlockToVerifications",
  one: {
    object: ponfBlock,
    metadata: {
      apiName: "chainVerifications",
      displayName: "Chain Verification",
      pluralDisplayName: "Chain Verifications",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: chainVerification,
    metadata: {
      apiName: "headBlock",
      displayName: "Head Block",
      pluralDisplayName: "Head Blocks",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "headBlockId",
});

export const linkVerificationToCharterGates = defineLink({
  apiName: "verificationToCharterGates",
  one: {
    object: chainVerification,
    metadata: {
      apiName: "charterGates",
      displayName: "Charter Gate",
      pluralDisplayName: "Charter Gates",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: kinokoCharterGate,
    metadata: {
      apiName: "chainVerification",
      displayName: "Chain Verification",
      pluralDisplayName: "Chain Verifications",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "verificationId",
});

export const linkCharterGateToGateReceipts = defineLink({
  apiName: "charterGateToGateReceipts",
  one: {
    object: kinokoCharterGate,
    metadata: {
      apiName: "gateReceipts",
      displayName: "Gate Receipt",
      pluralDisplayName: "Gate Receipts",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: kinokoGateReceipt,
    metadata: {
      apiName: "charterGate",
      displayName: "Charter Gate",
      pluralDisplayName: "Charter Gates",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "gateId",
});

// 5 ActionTypes (all enforcing VALIDATE_ONLY -> VALIDATE_AND_EXECUTE with SHA-256 ticket binding)
export const actionRecordFlow = defineCreateObjectAction({
  objectType: nutrientFlow,
  apiName: "record-flow",
  displayName: "Record Flow",
  status: "active",
  parameterConfiguration: {
    flowId: requiredStr(),
    flowUri: requiredStr(),
    flowRkey: requiredStr(),
    contributor: requiredStr(),
    amount: requiredDbl(),
    flowStatus: requiredChoice(FLOW_STATUSES),
    blockId: requiredStr(),
    localOnlyStorageKey: requiredStr(),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    recordedAt: requiredTs(),
    createdAt: requiredTs(),
  },
});

export const actionRecordThresholdCheck = defineCreateObjectAction({
  objectType: flowThresholdCheck,
  apiName: "record-threshold-check",
  displayName: "Record Threshold Check",
  status: "active",
  parameterConfiguration: {
    checkId: requiredStr(),
    threshold: requiredDbl(),
    pendingTotal: requiredDbl(),
    pendingCount: requiredInt(),
    reached: requiredBool(),
    blockId: requiredStr(),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    checkedAt: requiredTs(),
    createdAt: requiredTs(),
  },
});

export const actionFormPonfBlock = defineCreateObjectAction({
  objectType: ponfBlock,
  apiName: "form-ponf-block",
  displayName: "Form PoNF Block",
  status: "active",
  parameterConfiguration: {
    blockId: requiredStr(),
    blockUri: requiredStr(),
    blockRkey: requiredStr(),
    height: requiredInt(),
    prevHash: requiredStr(),
    hash: requiredStr(),
    threshold: requiredDbl(),
    total: requiredDbl(),
    flowCount: requiredInt(),
    flowIdsJson: requiredStr(),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    formedAt: requiredTs(),
    createdAt: requiredTs(),
  },
});

export const actionRecordChainVerification = defineCreateObjectAction({
  objectType: chainVerification,
  apiName: "record-chain-verification",
  displayName: "Record Chain Verification",
  status: "active",
  parameterConfiguration: {
    verificationId: requiredStr(),
    headBlockId: requiredStr(),
    headHash: requiredStr(),
    chainLength: requiredInt(),
    chainOk: requiredBool(),
    brokenAtHeight: requiredInt(),
    domainParityVerified: requiredBool(),
    executionPlane: requiredChoice(EXECUTION_PLANES),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    verifiedAt: requiredTs(),
    createdAt: requiredTs(),
  },
});

export const actionVerifyKinokoCharterGate = defineCreateObjectAction({
  objectType: kinokoCharterGate,
  apiName: "verify-kinoko-charter-gate",
  displayName: "Verify Kinoko Charter Gate",
  status: "active",
  parameterConfiguration: {
    gateId: requiredStr(),
    verificationId: requiredStr(),
    gateCode: requiredChoice(KINOKO_CHARTER_GATES),
    gateTitle: requiredStr(),
    adrReference: requiredStr(),
    invariantSummary: requiredStr(),
    verdict: requiredChoice(GATE_VERDICTS),
    failureReason: requiredStr(),
    executionPlane: requiredChoice(EXECUTION_PLANES),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    evaluatedAt: requiredTs(),
  },
});
