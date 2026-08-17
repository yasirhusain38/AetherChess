import Image from "next/image";
import { cn } from "@/lib/utils";

const LOGO = "/brand/aether-logo.jpeg";

/** Official Aether knight-in-A mark. */
export function BrandMark({
  size = 32,
  className,
  priority = false,
}: {
  size?: number;
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src={LOGO}
      alt="Aether Chess"
      width={size}
      height={size}
      priority={priority}
      className={cn("rounded-xl object-cover bg-black", className)}
    />
  );
}
