const PREVIEW = /^#\/(?:drive\/)?payslips-documents\/preview\/([0-9a-f][0-9a-f-]{7,})/i;

/** Identifiant du bulletin si le hash correspond à l'aperçu d'une fiche de paie, sinon `undefined`. */
export function payslipIdFromHash(hash: string): string | undefined {
  return PREVIEW.exec(hash)?.[1]?.toLowerCase();
}

export const HOOK_SOURCE = 'eurecia-payslip-hook';

export type HookMessage =
  | { source: typeof HOOK_SOURCE; type: 'pdf'; buffer: ArrayBuffer }
  | { source: typeof HOOK_SOURCE; type: 'route' };

export function isPdf(bytes: Uint8Array): boolean {
  // « %PDF- »
  return (
    bytes.length > 4 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  );
}
