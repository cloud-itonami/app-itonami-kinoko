import {
  type InterfaceType,
  type ObjectType,
  OntologyEntityTypeEnum,
  defineCreateObjectAction,
  defineLink,
  defineObject,
  importOntologyEntity,
  importSharedPropertyType,
} from "@osdk/maker";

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

const reqStr = () => ({ customParameterType: "string" as const, required: true });
const reqInt = () => ({ customParameterType: "integer" as const, required: true });
const reqDbl = () => ({ customParameterType: "double" as const, required: true });
const reqBool = () => ({ customParameterType: "boolean" as const, required: true });
const reqTs = () => ({ customParameterType: "timestamp" as const, required: true });
const reqChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

// Canonical SharedPropertyTypes imported from com-junkawasaki/west-manifest governance-core (zero local duplication)
export const sptValidationDigest = importSharedPropertyType({
  apiName: "validationDigest",
  packageName: "gov",
  typeHint: "string",
});
export const sptExecutionMode = importSharedPropertyType({
  apiName: "executionMode",
  packageName: "gov",
  typeHint: "string",
});
export const sptEgressPermitted = importSharedPropertyType({
  apiName: "egressPermitted",
  packageName: "gov",
  typeHint: "boolean",
});
export const sptGovernanceStatus = importSharedPropertyType({
  apiName: "governanceStatus",
  packageName: "gov",
  typeHint: "string",
});

// Canonical InterfaceType imported from west-manifest.governance-core
export const extDomainGovernedArtifact = {
  __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
  apiName: "gov.DomainGovernedArtifact",
  displayMetadata: {
    displayName: "DomainGovernedArtifact",
    description: "Canonical governed artifact interface imported from west-manifest governance-core.",
  },
  status: { type: "active" as const },
  extendsInterfaces: [],
  links: [],
  propertiesV2: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
  propertiesV3: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
} as const;
importOntologyEntity(extDomainGovernedArtifact as unknown as Parameters<typeof importOntologyEntity>[0]);

// Canonical parent ObjectTypes imported for cross-ontology defineLink
export const extRepositoryAnchor = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "gov.RepositoryAnchor",
  displayName: "Repository Anchor",
  pluralDisplayName: "Repository Anchors",
  primaryKeyPropertyApiName: "repoId",
  titlePropertyApiName: "repoId",
  properties: [
    { apiName: "repoId", type: "string", displayName: "Repository ID" },
    { apiName: "org", type: "string", displayName: "Owned Organization" },
    { apiName: "verificationState", type: "string", displayName: "Verification State" },
  ],
} as const;
importOntologyEntity(extRepositoryAnchor as unknown as Parameters<typeof importOntologyEntity>[0]);

export const extCanonicalParent = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "oac.SekaiShushuDomain",
  displayName: "Sekai Shushu Domain",
  pluralDisplayName: "Sekai Shushu Domains",
  primaryKeyPropertyApiName: "domainId",
  titlePropertyApiName: "domainId",
  properties: [
    { apiName: "domainId", type: "string", displayName: "Canonical Parent ID" },
    { apiName: "canonicalCode", type: "string", displayName: "Canonical Code" },
  ],
} as const;
importOntologyEntity(extCanonicalParent as unknown as Parameters<typeof importOntologyEntity>[0]);

const interfaceMapping = [
  {
    implements: extDomainGovernedArtifact as unknown as InterfaceType,
    propertyMapping: [
      { interfaceProperty: "gov.validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "gov.executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "gov.egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "gov.governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objNutrientFlow = defineObject({
  apiName: "NutrientFlow",
  displayName: "Nutrient Flow",
  pluralDisplayName: "Nutrient Flows",
  description: "A single nutrient contribution record that accumulates toward a block threshold.",
  primaryKeyPropertyApiName: "flowId",
  titlePropertyApiName: "flowId",
  implementsInterfaces: interfaceMapping,
  properties: {
    flowId: str(),
    nutrientType: str(),
    quantity: dbl(),
    sourceLabel: str(),
    recordedAt: ts(),
    isSealed: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objPonfBlock = defineObject({
  apiName: "PonfBlock",
  displayName: "PoNF Block",
  pluralDisplayName: "PoNF Blocks",
  description: "A sealed block of nutrient flows forming one link in the local hash chain.",
  primaryKeyPropertyApiName: "blockId",
  titlePropertyApiName: "blockId",
  implementsInterfaces: interfaceMapping,
  properties: {
    blockId: str(),
    height: int(),
    threshold: dbl(),
    blockHash: str(),
    previousHash: str(),
    sealedFlowCount: int(),
    sealedAt: ts(),
    flowId: str(),
    checkId: str(),
    verificationId: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objChainVerification = defineObject({
  apiName: "ChainVerification",
  displayName: "Chain Verification",
  pluralDisplayName: "Chain Verifications",
  description: "A record of a local chain integrity verification run.",
  primaryKeyPropertyApiName: "verificationId",
  titlePropertyApiName: "verificationId",
  implementsInterfaces: interfaceMapping,
  properties: {
    verificationId: str(),
    verifiedBlockCount: int(),
    isChainValid: bool(),
    verifiedAt: ts(),
    failureReason: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objFlowThresholdCheck = defineObject({
  apiName: "FlowThresholdCheck",
  displayName: "Flow Threshold Check",
  pluralDisplayName: "Flow Threshold Checks",
  description: "An evaluation of whether accumulated unsealed flows meet the block threshold.",
  primaryKeyPropertyApiName: "checkId",
  titlePropertyApiName: "checkId",
  implementsInterfaces: interfaceMapping,
  properties: {
    checkId: str(),
    accumulatedQuantity: dbl(),
    thresholdValue: dbl(),
    isThresholdMet: bool(),
    checkedAt: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objKinokoCharterGate = defineObject({
  apiName: "KinokoCharterGate",
  displayName: "Kinoko Charter Gate",
  pluralDisplayName: "Kinoko Charter Gates",
  description: "A governance gate that validates whether an operation conforms to the Kinoko charter rules.",
  primaryKeyPropertyApiName: "gateId",
  titlePropertyApiName: "gateId",
  implementsInterfaces: interfaceMapping,
  properties: {
    gateId: str(),
    gateVerdict: str(),
    charterVersion: str(),
    evaluatedAt: ts(),
    isLocalOnly: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objKinokoGateReceipt = defineObject({
  apiName: "KinokoGateReceipt",
  displayName: "Kinoko Gate Receipt",
  pluralDisplayName: "Kinoko Gate Receipts",
  description: "A receipt documenting the outcome of a charter gate evaluation for an operation.",
  primaryKeyPropertyApiName: "receiptId",
  titlePropertyApiName: "receiptId",
  implementsInterfaces: interfaceMapping,
  properties: {
    receiptId: str(),
    gateId: str(),
    operationLabel: str(),
    receiptIssuedAt: ts(),
    isAcknowledged: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkFlowSealedIntoBlock = defineLink({
  apiName: "flowSealedIntoBlock",
  one: {
    object: objNutrientFlow,
    metadata: {
      apiName: "sealedBlocks",
      displayName: "sealedBlocks",
      pluralDisplayName: "sealedBlocks",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objPonfBlock,
    metadata: {
      apiName: "sourceFlows",
      displayName: "sourceFlows",
      pluralDisplayName: "sourceFlows",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "flowId",
});

export const linkCheckTriggeredBlock = defineLink({
  apiName: "checkTriggeredBlock",
  one: {
    object: objFlowThresholdCheck,
    metadata: {
      apiName: "formedBlocks",
      displayName: "formedBlocks",
      pluralDisplayName: "formedBlocks",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objPonfBlock,
    metadata: {
      apiName: "triggeringCheck",
      displayName: "triggeringCheck",
      pluralDisplayName: "triggeringCheck",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "checkId",
});

export const linkGateIssuedReceipt = defineLink({
  apiName: "gateIssuedReceipt",
  one: {
    object: objKinokoCharterGate,
    metadata: {
      apiName: "issuedReceipts",
      displayName: "issuedReceipts",
      pluralDisplayName: "issuedReceipts",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objKinokoGateReceipt,
    metadata: {
      apiName: "sourceGate",
      displayName: "sourceGate",
      pluralDisplayName: "sourceGate",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "gateId",
});

export const linkVerificationCoversBlock = defineLink({
  apiName: "verificationCoversBlock",
  one: {
    object: objChainVerification,
    metadata: {
      apiName: "verifiedBlocks",
      displayName: "verifiedBlocks",
      pluralDisplayName: "verifiedBlocks",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objPonfBlock,
    metadata: {
      apiName: "verifyingRun",
      displayName: "verifyingRun",
      pluralDisplayName: "verifyingRun",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "verificationId",
});

export const linkToRepositoryAnchor = defineLink({
  apiName: "kinokoNutrientFlowToRepositoryAnchor",
  one: {
    object: extRepositoryAnchor as unknown as ObjectType,
    metadata: {
      apiName: "kinokoNutrientFlowGovernedRecords",
      displayName: "kinokoNutrientFlowGovernedRecords",
      pluralDisplayName: "kinokoNutrientFlowGovernedRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objNutrientFlow,
    metadata: {
      apiName: "repositoryAnchor",
      displayName: "repositoryAnchor",
      pluralDisplayName: "repositoryAnchor",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "repositoryAnchorId",
});

export const linkToCanonicalParent = defineLink({
  apiName: "kinokoNutrientFlowToCanonicalParent",
  one: {
    object: extCanonicalParent as unknown as ObjectType,
    metadata: {
      apiName: "kinokoNutrientFlowDomainItems",
      displayName: "kinokoNutrientFlowDomainItems",
      pluralDisplayName: "kinokoNutrientFlowDomainItems",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objNutrientFlow,
    metadata: {
      apiName: "canonicalDomain",
      displayName: "canonicalDomain",
      pluralDisplayName: "canonicalDomain",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "canonicalTargetId",
});

export const actionRecordNutrientFlow = defineCreateObjectAction({
  objectType: objNutrientFlow,
  apiName: "record-nutrient-flow",
  displayName: "Record Nutrient Flow",
  description: "Records a new nutrient flow contribution with quantity, type, and source label.",
  status: "active",
  parameterConfiguration: {
    flowId: reqStr(),
    nutrientType: reqStr(),
    quantity: reqDbl(),
    sourceLabel: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionCheckFlowThreshold = defineCreateObjectAction({
  objectType: objFlowThresholdCheck,
  apiName: "check-flow-threshold",
  displayName: "Check Flow Threshold",
  description: "Evaluates whether accumulated unsealed flows meet the block formation threshold.",
  status: "active",
  parameterConfiguration: {
    checkId: reqStr(),
    accumulatedQuantity: reqDbl(),
    thresholdValue: reqDbl(),
    isThresholdMet: reqBool(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionFormPofBlock = defineCreateObjectAction({
  objectType: objPonfBlock,
  apiName: "form-pof-block",
  displayName: "Form PoNF Block",
  description: "Seals all unsealed flows into a single block and computes the block hash chained to the previous block.",
  status: "active",
  parameterConfiguration: {
    blockId: reqStr(),
    height: reqInt(),
    threshold: reqDbl(),
    blockHash: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionVerifyChainIntegrity = defineCreateObjectAction({
  objectType: objChainVerification,
  apiName: "verify-chain-integrity",
  displayName: "Verify Chain Integrity",
  description: "Recomputes all block hashes in height order and records whether the chain is valid.",
  status: "active",
  parameterConfiguration: {
    verificationId: reqStr(),
    verifiedBlockCount: reqInt(),
    isChainValid: reqBool(),
    verifiedAt: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionEvaluateCharterGate = defineCreateObjectAction({
  objectType: objKinokoCharterGate,
  apiName: "evaluate-charter-gate",
  displayName: "Evaluate Charter Gate",
  description: "Checks whether a proposed operation conforms to the Kinoko charter governance rules.",
  status: "active",
  parameterConfiguration: {
    gateId: reqStr(),
    gateVerdict: reqStr(),
    charterVersion: reqStr(),
    evaluatedAt: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionIssueGateReceipt = defineCreateObjectAction({
  objectType: objKinokoGateReceipt,
  apiName: "issue-gate-receipt",
  displayName: "Issue Gate Receipt",
  description: "Issues a receipt documenting the outcome of a charter gate evaluation.",
  status: "active",
  parameterConfiguration: {
    receiptId: reqStr(),
    gateId: reqStr(),
    operationLabel: reqStr(),
    receiptIssuedAt: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
