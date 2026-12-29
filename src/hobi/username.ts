export function validUsername(value: string) {
  return /^[a-z][a-z0-9_]{2,23}$/.test(value);
}
