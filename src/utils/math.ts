export interface FractionValue {
  whole?: number;
  num: number;
  den: number;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function lcm(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.abs((a * b) / gcd(a, b));
}

export function lcmArray(nums: number[]): number {
  return nums.reduce((acc, val) => lcm(acc, val), 1);
}

export function toImproper(f: FractionValue): { num: number; den: number } {
  const whole = f.whole ?? 0;
  return {
    num: whole * f.den + f.num,
    den: f.den,
  };
}

export function simplify(num: number, den: number): { num: number; den: number } {
  if (num === 0) return { num: 0, den: 1 };
  const divisor = gcd(num, den);
  return {
    num: num / divisor,
    den: den / divisor,
  };
}

export function toMixed(num: number, den: number): { whole: number; num: number; den: number } {
  const s = simplify(num, den);
  const whole = Math.floor(s.num / s.den);
  const rem = s.num % s.den;
  return { whole, num: rem, den: s.den };
}

export function compareFractions(
  n1: number,
  d1: number,
  n2: number,
  d2: number
): '<' | '=' | '>' {
  const left = n1 * d2;
  const right = n2 * d1;
  if (left < right) return '<';
  if (left > right) return '>';
  return '=';
}

export function formatMixedLabel(num: number, den: number): string {
  if (num === 0) return '0';
  const s = simplify(num, den);
  if (s.den === 1) return `${s.num}`;
  const whole = Math.floor(s.num / s.den);
  const rem = s.num % s.den;
  if (whole === 0) return `${s.num}/${s.den}`;
  if (rem === 0) return `${whole}`;
  return `${whole} ${rem}/${s.den}`;
}
