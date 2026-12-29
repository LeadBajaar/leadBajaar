/** The hash Meta gave an uploaded ad image. The API answers { image: { hash } }; older shapes are still accepted. */
export function adImageHash(result: any): string | undefined {
  return (
    result?.image?.hash ??
    result?.hash ??
    (result?.images ? (Object.values(result.images)[0] as any)?.hash : undefined)
  );
}
