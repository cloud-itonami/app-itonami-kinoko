import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordChainVerification {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    brokenAtHeight: {
      displayName: 'BrokenAtHeight';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    chainLength: {
      displayName: 'ChainLength';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    chainOk: {
      displayName: 'ChainOk';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    domainParityVerified: {
      displayName: 'DomainParityVerified';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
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
    executionPlane: {
      displayName: 'ExecutionPlane';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    headBlockId: {
      displayName: 'HeadBlockId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    headHash: {
      displayName: 'HeadHash';
      multiplicity: false;
      nullable: false;
      type: 'string';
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
      nullable: false;
      type: 'string';
    };
    verifiedAt: {
      displayName: 'VerifiedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
  };

  export interface Params {
    readonly brokenAtHeight: ActionParam.PrimitiveType<'integer'>;

    readonly chainLength: ActionParam.PrimitiveType<'integer'>;

    readonly chainOk: ActionParam.PrimitiveType<'boolean'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly domainParityVerified: ActionParam.PrimitiveType<'boolean'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly executionPlane: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly headBlockId: ActionParam.PrimitiveType<'string'>;

    readonly headHash: ActionParam.PrimitiveType<'string'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly verificationId: ActionParam.PrimitiveType<'string'>;

    readonly verifiedAt: ActionParam.PrimitiveType<'timestamp'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: recordChainVerification.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordChainVerification.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 *
 * @param {ActionParam.PrimitiveType<"integer">} brokenAtHeight
 * @param {ActionParam.PrimitiveType<"integer">} chainLength
 * @param {ActionParam.PrimitiveType<"boolean">} chainOk
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} domainParityVerified
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} executionPlane
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} headBlockId
 * @param {ActionParam.PrimitiveType<"string">} headHash
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"string">} verificationId
 * @param {ActionParam.PrimitiveType<"timestamp">} verifiedAt
 */
export interface recordChainVerification extends ActionDefinition<recordChainVerification.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordChainVerification';
    description: '';
    displayName: 'Record Chain Verification';
    modifiedEntities: {
      ChainVerification: {
        created: true;
        modified: false;
      };
    };
    parameters: recordChainVerification.ParamsDefinition;
    rid: 'ri.action.record-chain-verification';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-chain-verification';

    signatures: recordChainVerification.Signatures;
  };
  apiName: 'recordChainVerification';
  type: 'action';
  unsanitizedApiName: 'record-chain-verification';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordChainVerification: recordChainVerification = {
  apiName: 'recordChainVerification',
  type: 'action',
  unsanitizedApiName: 'record-chain-verification',
  osdkMetadata: $osdkMetadata,
};
