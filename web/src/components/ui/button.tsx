import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

// A shadcn/ui-style component: you own the code, style it with Tailwind.
type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "default" | "outline" };

export function Button({ className, variant = "default", ...props }: Props) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50",
        variant === "default" && "bg-slate-900 text-white hover:bg-slate-700",
        variant === "outline" && "border border-slate-300 bg-white hover:bg-slate-100",
        className,
      )}
      {...props}
    />
  );
}
