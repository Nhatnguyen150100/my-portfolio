/** A display stat split into an animatable number and its fixed affixes. */
export type ParsedStat = {
  value: number;
  prefix: string;
  suffix: string;
  decimals: number;
};

// Optional non-digit prefix, one plain number, optional non-digit suffix.
// Grouped numbers like "1,000" intentionally do not match.
const STAT_RE = /^(\D*?)(\d+(?:\.\d+)?)(\D*)$/;

export function parseStat(raw: string): ParsedStat | null {
  const match = STAT_RE.exec(raw.trim());
  if (!match) return null;
  const [, prefix, num, suffix] = match;
  const decimals = num.includes('.') ? num.split('.')[1].length : 0;
  return { value: Number(num), prefix, suffix, decimals };
}

export function formatStat(stat: ParsedStat, current: number): string {
  return `${stat.prefix}${current.toFixed(stat.decimals)}${stat.suffix}`;
}
