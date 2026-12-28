export function isValidIsbn(isbn: string): boolean {
  if (/^(?:978\d|979[1-9])\d{9}$/.test(isbn)) {
    const sum = Array.from(isbn).reduce(
      (total, digit, index) =>
        total + Number(digit) * (index % 2 === 0 ? 1 : 3),
      0,
    );
    return sum % 10 === 0;
  }

  if (/^\d{9}[\dX]$/i.test(isbn)) {
    const sum = Array.from(isbn.toUpperCase()).reduce(
      (total, digit, index) =>
        total + (digit === "X" ? 10 : Number(digit)) * (10 - index),
      0,
    );
    return sum % 11 === 0;
  }

  return false;
}
