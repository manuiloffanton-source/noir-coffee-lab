const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function assetPath(src: string): string {
  if (!src.startsWith("/")) return src;
  if (!BASE_PATH) return src;
  return `${BASE_PATH}${src}`;
}
