import Image from "next/image";
import { LOGO_PATH } from "@/lib/site";
import { cn } from "@/lib/utils";

/** Official Aether Chess logo (Downloads/Aether Chess Logo.jpeg). */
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
      src={LOGO_PATH}
      alt="Aether Chess"
      width={size}
      height={size}
      priority={priority}
      className={cn("rounded-xl object-cover bg-black", className)}
    />
  );
}
