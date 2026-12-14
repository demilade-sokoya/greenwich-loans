import Image from "next/image";
import Link from "next/link";

/** The supplied logo SVG, unchanged, on a light surface. */
export function Logo({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="logo" aria-label={label}>
      <Image src="/greenwich-logo.svg" alt="" width={126} height={32} unoptimized priority />
    </Link>
  );
}
