export function allowNumbersOnly(e: KeyboardEvent): void {
  if (e.key.length === 1 && isNaN(Number(e.key))) {
    e.preventDefault();
  }
}
