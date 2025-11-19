export function round(value: number, stdError?: number): string {
  if (stdError !== undefined) return roundNumberWithError(value, stdError);
  return roundNumber(value);
}

export function roundNumber(value: number): string {
  const numDigits = 3;
  const orderOfMagnitude = Math.floor(Math.log10(value));

  const factor = 10 ** (numDigits - orderOfMagnitude - 1);

  return String(Math.round(value * factor) / factor);
}

export function roundNumberWithError(value: number, stdError: number): string {
  const orderOfMagnitude = Math.floor(Math.log10(stdError));
  const asTwoDigitNumber = Math.round(stdError * 10 ** (-orderOfMagnitude + 1));
  const numDigits = asTwoDigitNumber <= 25 ? 2 : 1;

  const factor = 10 ** (numDigits - orderOfMagnitude - 1);

  const stdErrStr = String(Math.round(stdError * factor) / factor);
  const valStr = String(Math.round(value * factor) / factor);

  return `${valStr}(${stdErrStr.replace(".", "").replace(/^0+/, "")})`;
}
