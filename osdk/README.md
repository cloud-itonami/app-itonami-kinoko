<!-- Auto-generated from osdk/ontology.mts + osdk/ontology.oac.kotoba. Do not hand-edit. -->
# cloud-itonami/app-itonami-kinoko — Palantir OSDK & Kotoba OaC

- **Ontology RID**: `ri.ontology.main.ontology.cloud-itonami-app-itonami-kinoko-v1`
- **Display Name**: Kinoko Nutrient Flow Ontology
- **Verification State**: `hypothesis`
- **Canonical Interface**: `gov.DomainGovernedArtifact` (zero local interface duplication)
- **Canonical Parent Target**: `oac.SekaiShushuDomain`
- **Cross-Ontology Links (2)**: `kinokoNutrientFlowToRepositoryAnchor` -> `gov.RepositoryAnchor`, `kinokoNutrientFlowToCanonicalParent` -> `oac.SekaiShushuDomain`
- **Indexed Markdown Artifacts**: 1 (`osdk/docs-manifest.oac.kotoba`)

## Local ObjectTypes (6)
- `NutrientFlow` (PK: `flowId`) — A single nutrient contribution record that accumulates toward a block threshold.
- `PonfBlock` (PK: `blockId`) — A sealed block of nutrient flows forming one link in the local hash chain.
- `ChainVerification` (PK: `verificationId`) — A record of a local chain integrity verification run.
- `FlowThresholdCheck` (PK: `checkId`) — An evaluation of whether accumulated unsealed flows meet the block threshold.
- `KinokoCharterGate` (PK: `gateId`) — A governance gate that validates whether an operation conforms to the Kinoko charter rules.
- `KinokoGateReceipt` (PK: `receiptId`) — A receipt documenting the outcome of a charter gate evaluation for an operation.
