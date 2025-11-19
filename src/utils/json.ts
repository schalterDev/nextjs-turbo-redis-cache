// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function bufferReviver(_: string, value: any): any {
  if (value && typeof value === 'object' && typeof value.$binary === 'string') {
    return Buffer.from(value.$binary, 'base64');
  }
  if (value && typeof value === 'object' && typeof value.$map === 'string') {
    return new Map(
      Object.entries(value.$map).map(([k, v]) => [
        k,
        Buffer.from(v as string, "base64"),
      ]),
    );
  }
  return value;
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function bufferReplacer(_: string, value: any): any {
  if (Buffer.isBuffer(value)) {
    return {
      $binary: value.toString('base64'),
    };
  }
  if (
    value &&
    typeof value === 'object' &&
    value?.type === 'Buffer' &&
    Array.isArray(value.data)
  ) {
    return {
      $binary: Buffer.from(value.data).toString('base64'),
    };
  }
  if (value && typeof value === 'object' && value instanceof Map) {
    return {
      $map: Object.fromEntries(
        Array.from(value.entries()).map(([key, value]) => [
          key,
          value.toString("base64"),
        ]),
      )
    }
  }
  return value;
}
