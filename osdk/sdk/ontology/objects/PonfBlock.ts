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
    | 'blockHash'
    | 'blockId'
    | 'canonicalTargetId'
    | 'checkId'
    | 'createdAt'
    | 'egressPermitted'
    | 'executionMode'
    | 'flowId'
    | 'governanceStatus'
    | 'height'
    | 'ontologyVerificationState'
    | 'previousHash'
    | 'repositoryAnchorId'
    | 'sealedAt'
    | 'sealedFlowCount'
    | 'threshold'
    | 'updatedAt'
    | 'validationDigest'
    | 'verificationId';

  export interface Links {
    readonly sourceFlows: $SingleLinkAccessor<NutrientFlow>;
    readonly triggeringCheck: $SingleLinkAccessor<FlowThresholdCheck>;
    readonly verifyingRun: $SingleLinkAccessor<ChainVerification>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'BlockHash'
     */
    readonly blockHash: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'BlockId'
     */
    readonly blockId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'CanonicalTargetId'
     */
    readonly canonicalTargetId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CheckId'
     */
    readonly checkId: $PropType['string'] | undefined;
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
    readonly flowId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Height'
     */
    readonly height: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'OntologyVerificationState'
     */
    readonly ontologyVerificationState: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'PreviousHash'
     */
    readonly previousHash: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RepositoryAnchorId'
     */
    readonly repositoryAnchorId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SealedAt'
     */
    readonly sealedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SealedFlowCount'
     */
    readonly sealedFlowCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Threshold'
     */
    readonly threshold: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'VerificationId'
     */
    readonly verificationId: $PropType['string'] | undefined;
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
    description: 'A sealed block of nutrient flows forming one link in the local hash chain.';
    displayName: 'PoNF Block';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {
      'gov.DomainGovernedArtifact': {};
    };
    inverseInterfaceMap: {
      'gov.DomainGovernedArtifact': {};
    };
    links: {
      sourceFlows: $ObjectMetadata.Link<NutrientFlow, false>;
      triggeringCheck: $ObjectMetadata.Link<FlowThresholdCheck, false>;
      verifyingRun: $ObjectMetadata.Link<ChainVerification, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'blockId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'BlockHash'
       */
      blockHash: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BlockId'
       */
      blockId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CanonicalTargetId'
       */
      canonicalTargetId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CheckId'
       */
      checkId: $PropertyDef<'string', 'nullable', 'single'>;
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
      flowId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Height'
       */
      height: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OntologyVerificationState'
       */
      ontologyVerificationState: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'PreviousHash'
       */
      previousHash: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RepositoryAnchorId'
       */
      repositoryAnchorId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SealedAt'
       */
      sealedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SealedFlowCount'
       */
      sealedFlowCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Threshold'
       */
      threshold: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'VerificationId'
       */
      verificationId: $PropertyDef<'string', 'nullable', 'single'>;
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
