export const formatNextSequenceNumber = (
  prefix: string,
  latestNumber: string | null | undefined,
): string => {
  const year = new Date().getFullYear();
  const fullPrefix = `${prefix}-${year}-`;

  if (!latestNumber || !latestNumber.startsWith(fullPrefix)) {
    return `${fullPrefix}00001`;
  }

  const suffix = latestNumber.slice(fullPrefix.length);
  const parsed = Number.parseInt(suffix, 10);
  const nextSeq = Number.isFinite(parsed) && parsed >= 0 ? parsed + 1 : 1;

  return `${fullPrefix}${String(nextSeq).padStart(5, "0")}`;
};
