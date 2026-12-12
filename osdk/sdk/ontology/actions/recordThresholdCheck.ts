import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordThresholdCheck {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    blockId: {
      displayName: 'BlockId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    checkedAt: {
      displayName: 'CheckedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    checkId: {
      displayName: 'CheckId';
      multiplicity: false;
      nullable: false;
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
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    pendingCount: {
      displayName: 'PendingCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    pendingTotal: {
      displayName: 'PendingTotal';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
    reached: {
      displayName: 'Reached';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    threshold: {
      displayName: 'Threshold';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  export interface Params {
    readonly blockId: ActionParam.PrimitiveType<'string'>;

    readonly checkedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly checkId: ActionParam.PrimitiveType<'string'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly pendingCount: ActionParam.PrimitiveType<'integer'>;

    readonly pendingTotal: ActionParam.PrimitiveType<'double'>;

    readonly reached: ActionParam.PrimitiveType<'boolean'>;

    readonly threshold: ActionParam.PrimitiveType<'double'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: recordThresholdCheck.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordThresholdCheck.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 *
 * @param {ActionParam.PrimitiveType<"string">} blockId
 * @param {ActionParam.PrimitiveType<"timestamp">} checkedAt
 * @param {ActionParam.PrimitiveType<"string">} checkId
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"integer">} pendingCount
 * @param {ActionParam.PrimitiveType<"double">} pendingTotal
 * @param {ActionParam.PrimitiveType<"boolean">} reached
 * @param {ActionParam.PrimitiveType<"double">} threshold
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface recordThresholdCheck extends ActionDefinition<recordThresholdCheck.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordThresholdCheck';
    description: '';
    displayName: 'Record Threshold Check';
    modifiedEntities: {
      FlowThresholdCheck: {
        created: true;
        modified: false;
      };
    };
    parameters: recordThresholdCheck.ParamsDefinition;
    rid: 'ri.action.record-threshold-check';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-threshold-check';

    signatures: recordThresholdCheck.Signatures;
  };
  apiName: 'recordThresholdCheck';
  type: 'action';
  unsanitizedApiName: 'record-threshold-check';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordThresholdCheck: recordThresholdCheck = {
  apiName: 'recordThresholdCheck',
  type: 'action',
  unsanitizedApiName: 'record-threshold-check',
  osdkMetadata: $osdkMetadata,
};
