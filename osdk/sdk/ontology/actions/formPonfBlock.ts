import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace formPonfBlock {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    blockId: {
      displayName: 'BlockId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    blockRkey: {
      displayName: 'BlockRkey';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    blockUri: {
      displayName: 'BlockUri';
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
    flowCount: {
      displayName: 'FlowCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    flowIdsJson: {
      displayName: 'FlowIdsJson';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    formedAt: {
      displayName: 'FormedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    hash: {
      displayName: 'Hash';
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
    prevHash: {
      displayName: 'PrevHash';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    threshold: {
      displayName: 'Threshold';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
    total: {
      displayName: 'Total';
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

    readonly blockRkey: ActionParam.PrimitiveType<'string'>;

    readonly blockUri: ActionParam.PrimitiveType<'string'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly flowCount: ActionParam.PrimitiveType<'integer'>;

    readonly flowIdsJson: ActionParam.PrimitiveType<'string'>;

    readonly formedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly hash: ActionParam.PrimitiveType<'string'>;

    readonly height: ActionParam.PrimitiveType<'integer'>;

    readonly prevHash: ActionParam.PrimitiveType<'string'>;

    readonly threshold: ActionParam.PrimitiveType<'double'>;

    readonly total: ActionParam.PrimitiveType<'double'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: formPonfBlock.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<formPonfBlock.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 *
 * @param {ActionParam.PrimitiveType<"string">} blockId
 * @param {ActionParam.PrimitiveType<"string">} blockRkey
 * @param {ActionParam.PrimitiveType<"string">} blockUri
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"integer">} flowCount
 * @param {ActionParam.PrimitiveType<"string">} flowIdsJson
 * @param {ActionParam.PrimitiveType<"timestamp">} formedAt
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} hash
 * @param {ActionParam.PrimitiveType<"integer">} height
 * @param {ActionParam.PrimitiveType<"string">} prevHash
 * @param {ActionParam.PrimitiveType<"double">} threshold
 * @param {ActionParam.PrimitiveType<"double">} total
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface formPonfBlock extends ActionDefinition<formPonfBlock.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'formPonfBlock';
    description: '';
    displayName: 'Form PoNF Block';
    modifiedEntities: {
      PonfBlock: {
        created: true;
        modified: false;
      };
    };
    parameters: formPonfBlock.ParamsDefinition;
    rid: 'ri.action.form-ponf-block';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'form-ponf-block';

    signatures: formPonfBlock.Signatures;
  };
  apiName: 'formPonfBlock';
  type: 'action';
  unsanitizedApiName: 'form-ponf-block';
  osdkMetadata: typeof $osdkMetadata;
}

export const formPonfBlock: formPonfBlock = {
  apiName: 'formPonfBlock',
  type: 'action',
  unsanitizedApiName: 'form-ponf-block',
  osdkMetadata: $osdkMetadata,
};
