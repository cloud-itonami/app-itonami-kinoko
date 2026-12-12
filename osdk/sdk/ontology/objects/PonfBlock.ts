import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { NutrientFlow } from './NutrientFlow.js';
import type { FlowThresholdCheck } from './FlowThresholdCheck.js';
import type { ChainVerification } from './ChainVerification.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace PonfBlock {
  export type PropertyKeys =
    | 'blockId'
    | 'blockRkey'
    | 'blockUri'
    | 'createdAt'
    | 'egressPermitted'
    | 'executionMode'
    | 'flowCount'
    | 'flowIdsJson'
    | 'formedAt'
    | 'governanceStatus'
    | 'hash'
    | 'height'
    | 'prevHash'
    | 'threshold'
    | 'total'
    | 'validationDigest';

  export interface Links {
    readonly chainVerifications: ChainVerification.ObjectSet;
    readonly flows: NutrientFlow.ObjectSet;
    readonly thresholdChecks: FlowThresholdCheck.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'BlockId'
     */
    readonly blockId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'BlockRkey'
     */
    readonly blockRkey: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'BlockUri'
     */
    readonly blockUri: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FlowCount'
     */
    readonly flowCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FlowIdsJson'
     */
    readonly flowIdsJson: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FormedAt'
     */
    readonly formedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Hash'
     */
    readonly hash: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Height'
     */
    readonly height: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'PrevHash'
     */
    readonly prevHash: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Threshold'
     */
    readonly threshold: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Total'
     */
    readonly total: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<PonfBlock, PonfBlock.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof PonfBlock.Props = keyof PonfBlock.Props,
  > = $Osdk.Instance<PonfBlock, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof PonfBlock.Props = keyof PonfBlock.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface PonfBlock extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'PonfBlock';
  primaryKeyApiName: 'blockId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: PonfBlock.ObjectSet;
    props: PonfBlock.Props;
    linksType: PonfBlock.Links;
    strictProps: PonfBlock.StrictProps;
    requiredProps: 'blockId';
    apiName: 'PonfBlock';
    description: 'Fruiting-body PoNF block (cloud.itonami.apps.kinoko.block) sealing all pending flows into a local SHA-256 hash chain.';
    displayName: 'PoNF Block';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {
      KinokoGovernedArtifact: {};
    };
    inverseInterfaceMap: {
      KinokoGovernedArtifact: {};
    };
    links: {
      chainVerifications: $ObjectMetadata.Link<ChainVerification, true>;
      flows: $ObjectMetadata.Link<NutrientFlow, true>;
      thresholdChecks: $ObjectMetadata.Link<FlowThresholdCheck, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'blockId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'BlockId'
       */
      blockId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BlockRkey'
       */
      blockRkey: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BlockUri'
       */
      blockUri: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FlowCount'
       */
      flowCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FlowIdsJson'
       */
      flowIdsJson: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FormedAt'
       */
      formedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Hash'
       */
      hash: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Height'
       */
      height: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'PrevHash'
       */
      prevHash: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Threshold'
       */
      threshold: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Total'
       */
      total: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.PonfBlock';
    status: 'ACTIVE';
    titleProperty: 'blockId';
    type: 'object';
    visibility: undefined;
  };
}

export const PonfBlock = {
  type: 'object',
  apiName: 'PonfBlock',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'blockId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.PonfBlock',
  },
} satisfies PonfBlock & { internalDoNotUseMetadata: { rid: string } } as PonfBlock;
