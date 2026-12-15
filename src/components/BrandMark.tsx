import Image from "next/image";
import Link from "next/link";

type BrandMarkProps = {
  href?: string | null;
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
};

const sizes = {
  sm: { mark: 28, word: false as const },
  md: { mark: 40, word: true as const },
  lg: { mark: 120, word: true as const },
};

export function BrandMark({
  href = "/",
  size = "md",
  showWordmark,
  className = "",
}: BrandMarkProps) {
  const cfg = sizes[size];
  const withWord = showWordmark ?? cfg.word;

  const inner = (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <Image
        src={withWord && size === "lg" ? "/lotcue-logo.png" : "/lotcue-mark.png"}
        alt="Lotcue"
        width={withWord && size === "lg" ? 220 : cfg.mark}
        height={withWord && size === "lg" ? 220 : cfg.mark}
        className={
          size === "lg" ? "h-auto w-[min(160px,42vw)]" : "h-auto w-auto"
        }
        priority={size === "lg"}
      />
      {withWord && size !== "lg" ? (
        <span className="text-lg font-semibold tracking-tight text-foreground">
          lotcue
        </span>
      ) : null}
    </span>
  );

  if (href === null) return inner;
  return (
    <Link href={href ?? "/"} className="inline-flex w-fit no-underline">
      {inner}
    </Link>
  );
}
