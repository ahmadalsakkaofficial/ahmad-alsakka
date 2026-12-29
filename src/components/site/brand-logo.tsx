import { cn } from "@/lib/utils";

/**
 * Ahmad Alsakka logo (gold mark + cream name), for dark backgrounds.
 * Brand guide minimums: horizontal 230px wide, mobile version 128px wide.
 */
export function BrandLogo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-block shrink-0", className)}>
      <img
        src="/brand/Alsakka-Mobile-Gold.svg"
        alt="أحمد السقا"
        width={152}
        height={40}
        className="h-10 w-auto sm:hidden"
      />
      <img
        src="/brand/Alsakka-Horizontal-Gold.svg"
        alt="أحمد السقا، Ahmad Alsakka"
        width={230}
        height={76}
        className="hidden h-[76px] w-auto sm:block"
      />
    </span>
  );
}
