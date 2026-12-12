import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { PonfBlock } from './PonfBlock.js';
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

export namespace NutrientFlow {
  export type PropertyKeys =
    | 'amount'
    | 'blockId'
    | 'contributor'
    | 'createdAt'
    | 'egressPermitted'
    | 'executionMode'
    | 'flowId'
    | 'flowRkey'
    | 'flowStatus'
    | 'flowUri'
    | 'governanceStatus'
    | 'localOnlyStorageKey'
    | 'recordedAt'
    | 'validationDigest';

  export interface Links {
    readonly ponfBlock: $SingleLinkAccessor<PonfBlock>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'Amount'
     */
    readonly amount: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'BlockId'
     */
    readonly blockId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Contributor'
     */
    readonly contributor: $PropType['string'] | undefined;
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
     *   display name: 'FlowId'
     */
    readonly flowId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'FlowRkey'
     */
    readonly flowRkey: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FlowStatus'
     */
    readonly flowStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FlowUri'
     */
    readonly flowUri: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LocalOnlyStorageKey'
     */
    readonly localOnlyStorageKey: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RecordedAt'
     */
    readonly recordedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<NutrientFlow, NutrientFlow.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof NutrientFlow.Props = keyof NutrientFlow.Props,
  > = $Osdk.Instance<NutrientFlow, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof NutrientFlow.Props = keyof NutrientFlow.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface NutrientFlow extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'NutrientFlow';
  primaryKeyApiName: 'flowId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: NutrientFlow.ObjectSet;
    props: NutrientFlow.Props;
    linksType: NutrientFlow.Links;
    strictProps: NutrientFlow.StrictProps;
    requiredProps: 'flowId';
    apiName: 'NutrientFlow';
    description: 'PoNF nutrient-flow contribution (cloud.itonami.apps.kinoko.flow) transitioning from pending to sealed once included in a PonfBlock.';
    displayName: 'Nutrient Flow';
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
      ponfBlock: $ObjectMetadata.Link<PonfBlock, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'flowId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'Amount'
       */
      amount: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BlockId'
       */
      blockId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Contributor'
       */
      contributor: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'FlowId'
       */
      flowId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FlowRkey'
       */
      flowRkey: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FlowStatus'
       */
      flowStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FlowUri'
       */
      flowUri: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LocalOnlyStorageKey'
       */
      localOnlyStorageKey: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RecordedAt'
       */
      recordedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.NutrientFlow';
    status: 'ACTIVE';
    titleProperty: 'flowId';
    type: 'object';
    visibility: undefined;
  };
}

export const NutrientFlow = {
  type: 'object',
  apiName: 'NutrientFlow',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'flowId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.NutrientFlow',
  },
} satisfies NutrientFlow & { internalDoNotUseMetadata: { rid: string } } as NutrientFlow;
