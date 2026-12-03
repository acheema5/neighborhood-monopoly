const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** A short, stable code the resident shows and the shop matches in its portal. */
export function redemptionCode(businessId: string) {
  let h = 2166136261;
  for (let i = 0; i < businessId.length; i++) h = Math.imul(h ^ businessId.charCodeAt(i), 16777619);
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += ALPHABET[(h >>> (i * 5)) & 31];
  }
  return `NM-${code}`;
}
