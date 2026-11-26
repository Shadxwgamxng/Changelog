/* eslint-disable @next/next/no-img-element */
export function ProofMedia({ url, type, alt }: { url: string; type: string; alt: string }) {
  return type.startsWith("video/") ? (
    <video src={url} controls preload="metadata" playsInline className="max-h-96 w-full bg-ink object-contain" aria-label={alt} />
  ) : (
    <img src={url} alt={alt} className="max-h-96 w-full bg-ink object-contain" />
  );
}
