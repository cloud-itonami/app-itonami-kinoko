import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace formPofBlock {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    blockHash: {
      displayName: 'BlockHash';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    blockId: {
      displayName: 'BlockId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    canonicalTargetId: {
      displayName: 'CanonicalTargetId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    checkId: {
      displayName: 'CheckId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    flowId: {
      displayName: 'FlowId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    height: {
      displayName: 'Height';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    ontologyVerificationState: {
      displayName: 'OntologyVerificationState';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    previousHash: {
      displayName: 'PreviousHash';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    repositoryAnchorId: {
      displayName: 'RepositoryAnchorId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    sealedAt: {
      displayName: 'SealedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    sealedFlowCount: {
      displayName: 'SealedFlowCount';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    threshold: {
      displayName: 'Threshold';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    verificationId: {
      displayName: 'VerificationId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  /**
   * Seals all unsealed flows into a single block and computes the block hash chained to the previous block.
   */
  export interface Params {
    readonly blockHash: ActionParam.PrimitiveType<'string'>;

    readonly blockId: ActionParam.PrimitiveType<'string'>;

    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly checkId?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly flowId?: ActionParam.PrimitiveType<'string'> | null;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly height: ActionParam.PrimitiveType<'integer'>;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly previousHash?: ActionParam.PrimitiveType<'string'> | null;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly sealedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly sealedFlowCount?: ActionParam.PrimitiveType<'integer'> | null;

    readonly threshold: ActionParam.PrimitiveType<'double'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly verificationId?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Seals all unsealed flows into a single block and computes the block hash chained to the previous block.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: formPofBlock.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<formPofBlock.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Seals all unsealed flows into a single block and computes the block hash chained to the previous block.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} blockHash
 * @param {ActionParam.PrimitiveType<"string">} blockId
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"string">} [checkId]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} [flowId]
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"integer">} height
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"string">} [previousHash]
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"timestamp">} [sealedAt]
 * @param {ActionParam.PrimitiveType<"integer">} [sealedFlowCount]
 * @param {ActionParam.PrimitiveType<"double">} threshold
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"string">} [verificationId]
 */
export interface formPofBlock extends ActionDefinition<formPofBlock.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'formPofBlock';
    description: 'Seals all unsealed flows into a single block and computes the block hash chained to the previous block.';
    displayName: 'Form PoNF Block';
    modifiedEntities: {
      PonfBlock: {
        created: true;
        modified: false;
      };
    };
    parameters: formPofBlock.ParamsDefinition;
    rid: 'ri.action.form-pof-block';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'form-pof-block';

    signatures: formPofBlock.Signatures;
  };
  apiName: 'formPofBlock';
  type: 'action';
  unsanitizedApiName: 'form-pof-block';
  osdkMetadata: typeof $osdkMetadata;
}

export const formPofBlock: formPofBlock = {
  apiName: 'formPofBlock',
  type: 'action',
  unsanitizedApiName: 'form-pof-block',
  osdkMetadata: $osdkMetadata,
};
