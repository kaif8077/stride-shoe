export const validUPI = (value) =>
  /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9.-]{1,63}$/.test(value.trim());
export function detectCard(number) {
  const digits = number.replace(/\D/g, "");
  if (/^4/.test(digits)) return "Visa";
  if (/^(5[1-5]|2(?:2[2-9]|[3-6]\d|7[01]|720))/.test(digits))
    return "Mastercard";
  if (/^(60|65|81|82|508)/.test(digits)) return "RuPay";
  return "";
}
export function luhn(number) {
  const digits = number.replace(/\D/g, "");
  if (digits.length !== 16) return false;
  return (
    [...digits].reverse().reduce((sum, digit, i) => {
      let n = Number(digit);
      if (i % 2) {
        n *= 2;
        if (n > 9) n -= 9;
      }
      return sum + n;
    }, 0) %
      10 ===
    0
  );
}
export function validExpiry(expiry, now = new Date()) {
  const match = expiry.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
  if (!match) return false;
  const [, month, year] = match;
  const end = new Date(2000 + Number(year), Number(month), 1);
  return end > now;
}
export function validCard(card, now = new Date()) {
  return (
    !!detectCard(card.number) &&
    luhn(card.number) &&
    validExpiry(card.expiry, now) &&
    /^\d{3}$/.test(card.cvv) &&
    card.name.trim().length >= 3
  );
}
export function formatCard(value) {
  return value
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(.{4})(?=.)/g, "$1 ");
}
export function formatExpiry(value) {
  const clean = value.replace(/\D/g, "").slice(0, 4);
  return clean.length > 2 ? clean.slice(0, 2) + "/" + clean.slice(2) : clean;
}
