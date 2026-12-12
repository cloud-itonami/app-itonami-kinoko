import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { PonfBlock } from './PonfBlock.js';
import type { KinokoCharterGate } from './KinokoCharterGate.js';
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

export namespace ChainVerification {
  export type PropertyKeys =
    | 'brokenAtHeight'
    | 'chainLength'
    | 'chainOk'
    | 'createdAt'
    | 'domainParityVerified'
    | 'egressPermitted'
    | 'executionMode'
    | 'executionPlane'
    | 'governanceStatus'
    | 'headBlockId'
    | 'headHash'
    | 'validationDigest'
    | 'verificationId'
    | 'verifiedAt';

  export interface Links {
    readonly charterGates: KinokoCharterGate.ObjectSet;
    readonly headBlock: $SingleLinkAccessor<PonfBlock>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'BrokenAtHeight'
     */
    readonly brokenAtHeight: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ChainLength'
     */
    readonly chainLength: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ChainOk'
     */
    readonly chainOk: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DomainParityVerified'
     */
    readonly domainParityVerified: $PropType['boolean'] | undefined;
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
     *   display name: 'ExecutionPlane'
     */
    readonly executionPlane: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'HeadBlockId'
     */
    readonly headBlockId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'HeadHash'
     */
    readonly headHash: $PropType['string'] | undefined;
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
    readonly verificationId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'VerifiedAt'
     */
    readonly verifiedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<ChainVerification, ChainVerification.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ChainVerification.Props = keyof ChainVerification.Props,
  > = $Osdk.Instance<ChainVerification, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ChainVerification.Props = keyof ChainVerification.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface ChainVerification extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'ChainVerification';
  primaryKeyApiName: 'verificationId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: ChainVerification.ObjectSet;
    props: ChainVerification.Props;
    linksType: ChainVerification.Links;
    strictProps: ChainVerification.StrictProps;
    requiredProps: 'verificationId';
    apiName: 'ChainVerification';
    description: 'Height-ordered SHA-256 hash-chain verification snapshot against PonfBlock records and src/domain/index.ts parity.';
    displayName: 'Chain Verification';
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
      charterGates: $ObjectMetadata.Link<KinokoCharterGate, true>;
      headBlock: $ObjectMetadata.Link<PonfBlock, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'verificationId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'BrokenAtHeight'
       */
      brokenAtHeight: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ChainLength'
       */
      chainLength: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ChainOk'
       */
      chainOk: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DomainParityVerified'
       */
      domainParityVerified: $PropertyDef<'boolean', 'nullable', 'single'>;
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
       *   display name: 'ExecutionPlane'
       */
      executionPlane: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'HeadBlockId'
       */
      headBlockId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'HeadHash'
       */
      headHash: $PropertyDef<'string', 'nullable', 'single'>;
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
      verificationId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'VerifiedAt'
       */
      verifiedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.ChainVerification';
    status: 'ACTIVE';
    titleProperty: 'verificationId';
    type: 'object';
    visibility: undefined;
  };
}

export const ChainVerification = {
  type: 'object',
  apiName: 'ChainVerification',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'verificationId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.ChainVerification',
  },
} satisfies ChainVerification & { internalDoNotUseMetadata: { rid: string } } as ChainVerification;
