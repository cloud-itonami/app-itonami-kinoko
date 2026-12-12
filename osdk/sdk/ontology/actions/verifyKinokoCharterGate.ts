import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace verifyKinokoCharterGate {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    adrReference: {
      displayName: 'AdrReference';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    evaluatedAt: {
      displayName: 'EvaluatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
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
    failureReason: {
      displayName: 'FailureReason';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    gateCode: {
      displayName: 'GateCode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    gateId: {
      displayName: 'GateId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    gateTitle: {
      displayName: 'GateTitle';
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
    invariantSummary: {
      displayName: 'InvariantSummary';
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
    verdict: {
      displayName: 'Verdict';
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
  };

  export interface Params {
    readonly adrReference: ActionParam.PrimitiveType<'string'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly evaluatedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly executionPlane: ActionParam.PrimitiveType<'string'>;

    readonly failureReason: ActionParam.PrimitiveType<'string'>;

    readonly gateCode: ActionParam.PrimitiveType<'string'>;

    readonly gateId: ActionParam.PrimitiveType<'string'>;

    readonly gateTitle: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly invariantSummary: ActionParam.PrimitiveType<'string'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly verdict: ActionParam.PrimitiveType<'string'>;

    readonly verificationId: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: verifyKinokoCharterGate.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<verifyKinokoCharterGate.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 *
 * @param {ActionParam.PrimitiveType<"string">} adrReference
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"timestamp">} evaluatedAt
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} executionPlane
 * @param {ActionParam.PrimitiveType<"string">} failureReason
 * @param {ActionParam.PrimitiveType<"string">} gateCode
 * @param {ActionParam.PrimitiveType<"string">} gateId
 * @param {ActionParam.PrimitiveType<"string">} gateTitle
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} invariantSummary
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"string">} verdict
 * @param {ActionParam.PrimitiveType<"string">} verificationId
 */
export interface verifyKinokoCharterGate extends ActionDefinition<verifyKinokoCharterGate.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'verifyKinokoCharterGate';
    description: '';
    displayName: 'Verify Kinoko Charter Gate';
    modifiedEntities: {
      KinokoCharterGate: {
        created: true;
        modified: false;
      };
    };
    parameters: verifyKinokoCharterGate.ParamsDefinition;
    rid: 'ri.action.verify-kinoko-charter-gate';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'verify-kinoko-charter-gate';

    signatures: verifyKinokoCharterGate.Signatures;
  };
  apiName: 'verifyKinokoCharterGate';
  type: 'action';
  unsanitizedApiName: 'verify-kinoko-charter-gate';
  osdkMetadata: typeof $osdkMetadata;
}

export const verifyKinokoCharterGate: verifyKinokoCharterGate = {
  apiName: 'verifyKinokoCharterGate',
  type: 'action',
  unsanitizedApiName: 'verify-kinoko-charter-gate',
  osdkMetadata: $osdkMetadata,
};
