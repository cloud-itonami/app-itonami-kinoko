import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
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

export namespace KinokoGateReceipt {
  export type PropertyKeys =
    | 'actor'
    | 'dryRunDigest'
    | 'egressPermitted'
    | 'executionMode'
    | 'executionPlane'
    | 'gateCode'
    | 'gateId'
    | 'governanceStatus'
    | 'receiptId'
    | 'recordedAt'
    | 'targetId'
    | 'validationDigest'
    | 'verdict';

  export interface Links {
    readonly charterGate: $SingleLinkAccessor<KinokoCharterGate>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'Actor'
     */
    readonly actor: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DryRunDigest'
     */
    readonly dryRunDigest: $PropType['string'] | undefined;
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
     *   display name: 'GateCode'
     */
    readonly gateCode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GateId'
     */
    readonly gateId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ReceiptId'
     */
    readonly receiptId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'RecordedAt'
     */
    readonly recordedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TargetId'
     */
    readonly targetId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Verdict'
     */
    readonly verdict: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<KinokoGateReceipt, KinokoGateReceipt.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KinokoGateReceipt.Props = keyof KinokoGateReceipt.Props,
  > = $Osdk.Instance<KinokoGateReceipt, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KinokoGateReceipt.Props = keyof KinokoGateReceipt.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface KinokoGateReceipt extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'KinokoGateReceipt';
  primaryKeyApiName: 'receiptId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: KinokoGateReceipt.ObjectSet;
    props: KinokoGateReceipt.Props;
    linksType: KinokoGateReceipt.Links;
    strictProps: KinokoGateReceipt.StrictProps;
    requiredProps: 'receiptId';
    apiName: 'KinokoGateReceipt';
    description: 'Verifiable admission and execution receipt for a Kinoko charter gate under VALIDATE_ONLY -> VALIDATE_AND_EXECUTE.';
    displayName: 'Kinoko Gate Receipt';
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
      charterGate: $ObjectMetadata.Link<KinokoCharterGate, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'receiptId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'Actor'
       */
      actor: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DryRunDigest'
       */
      dryRunDigest: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'GateCode'
       */
      gateCode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GateId'
       */
      gateId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReceiptId'
       */
      receiptId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RecordedAt'
       */
      recordedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TargetId'
       */
      targetId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Verdict'
       */
      verdict: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.KinokoGateReceipt';
    status: 'ACTIVE';
    titleProperty: 'gateCode';
    type: 'object';
    visibility: undefined;
  };
}

export const KinokoGateReceipt = {
  type: 'object',
  apiName: 'KinokoGateReceipt',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'receiptId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.KinokoGateReceipt',
  },
} satisfies KinokoGateReceipt & { internalDoNotUseMetadata: { rid: string } } as KinokoGateReceipt;
