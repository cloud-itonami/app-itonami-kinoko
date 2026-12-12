import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

import type {
  InterfaceDefinition as $InterfaceDefinition,
  InterfaceMetadata as $InterfaceMetadata,
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export type OsdkObjectLinks$KinokoGovernedArtifact = {};

export namespace KinokoGovernedArtifact {
  export type PropertyKeys = 'egressPermitted' | 'executionMode' | 'governanceStatus' | 'validationDigest';

  export interface Props {
    /**
     *   display name: 'Egress Permitted',
     *
     *   description: Green-Cross ADR-2608130100 egress flag; defaults to false (fail-closed, zero network egress).
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   display name: 'Execution Mode',
     *
     *   description: Palantir OSDK governed execution mode (VALIDATE_ONLY or VALIDATE_AND_EXECUTE).
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   display name: 'Governance Status',
     *
     *   description: Fail-closed OSDK governance status.
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   display name: 'Validation Digest',
     *
     *   description: Canonical SHA-256 digest binding VALIDATE_ONLY admission to VALIDATE_AND_EXECUTE.
     */
    readonly validationDigest: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<KinokoGovernedArtifact, KinokoGovernedArtifact.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KinokoGovernedArtifact.Props = keyof KinokoGovernedArtifact.Props,
  > = $Osdk.Instance<KinokoGovernedArtifact, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KinokoGovernedArtifact.Props = keyof KinokoGovernedArtifact.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface KinokoGovernedArtifact extends $InterfaceDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'interface';
  apiName: 'KinokoGovernedArtifact';
  __DefinitionMetadata?: {
    objectSet: KinokoGovernedArtifact.ObjectSet;
    props: KinokoGovernedArtifact.Props;
    linksType: OsdkObjectLinks$KinokoGovernedArtifact;
    strictProps: KinokoGovernedArtifact.StrictProps;
    apiName: 'KinokoGovernedArtifact';
    description: 'Common interface for cloud-itonami/app-itonami-kinoko (Kinoko PoNF) consensus objects governed under charter gates KN1-KN7, Green-Cross (ADR-2608130100), and Credential Cards (ADR-0093).';
    displayName: 'Kinoko Governed Artifact';
    implementedBy: [];
    implements: [];
    links: {};
    properties: {
      /**
       *   display name: 'Egress Permitted',
       *
       *   description: Green-Cross ADR-2608130100 egress flag; defaults to false (fail-closed, zero network egress).
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   display name: 'Execution Mode',
       *
       *   description: Palantir OSDK governed execution mode (VALIDATE_ONLY or VALIDATE_AND_EXECUTE).
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   display name: 'Governance Status',
       *
       *   description: Fail-closed OSDK governance status.
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   display name: 'Validation Digest',
       *
       *   description: Canonical SHA-256 digest binding VALIDATE_ONLY admission to VALIDATE_AND_EXECUTE.
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.interface.KinokoGovernedArtifact';
    type: 'interface';
  };
}

export const KinokoGovernedArtifact = {
  type: 'interface',
  apiName: 'KinokoGovernedArtifact',
  osdkMetadata: $osdkMetadata,
  internalDoNotUseMetadata: {
    rid: 'ri.interface.KinokoGovernedArtifact',
  },
} satisfies KinokoGovernedArtifact & { internalDoNotUseMetadata: { rid: string } } as KinokoGovernedArtifact;
