import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordFlow {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    amount: {
      displayName: 'Amount';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
    blockId: {
      displayName: 'BlockId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    contributor: {
      displayName: 'Contributor';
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
    flowId: {
      displayName: 'FlowId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    flowRkey: {
      displayName: 'FlowRkey';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    flowStatus: {
      displayName: 'FlowStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    flowUri: {
      displayName: 'FlowUri';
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
    localOnlyStorageKey: {
      displayName: 'LocalOnlyStorageKey';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    recordedAt: {
      displayName: 'RecordedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  export interface Params {
    readonly amount: ActionParam.PrimitiveType<'double'>;

    readonly blockId: ActionParam.PrimitiveType<'string'>;

    readonly contributor: ActionParam.PrimitiveType<'string'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly flowId: ActionParam.PrimitiveType<'string'>;

    readonly flowRkey: ActionParam.PrimitiveType<'string'>;

    readonly flowStatus: ActionParam.PrimitiveType<'string'>;

    readonly flowUri: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly localOnlyStorageKey: ActionParam.PrimitiveType<'string'>;

    readonly recordedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: recordFlow.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordFlow.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 *
 * @param {ActionParam.PrimitiveType<"double">} amount
 * @param {ActionParam.PrimitiveType<"string">} blockId
 * @param {ActionParam.PrimitiveType<"string">} contributor
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} flowId
 * @param {ActionParam.PrimitiveType<"string">} flowRkey
 * @param {ActionParam.PrimitiveType<"string">} flowStatus
 * @param {ActionParam.PrimitiveType<"string">} flowUri
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} localOnlyStorageKey
 * @param {ActionParam.PrimitiveType<"timestamp">} recordedAt
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface recordFlow extends ActionDefinition<recordFlow.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordFlow';
    description: '';
    displayName: 'Record Flow';
    modifiedEntities: {
      NutrientFlow: {
        created: true;
        modified: false;
      };
    };
    parameters: recordFlow.ParamsDefinition;
    rid: 'ri.action.record-flow';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-flow';

    signatures: recordFlow.Signatures;
  };
  apiName: 'recordFlow';
  type: 'action';
  unsanitizedApiName: 'record-flow';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordFlow: recordFlow = {
  apiName: 'recordFlow',
  type: 'action',
  unsanitizedApiName: 'record-flow',
  osdkMetadata: $osdkMetadata,
};
