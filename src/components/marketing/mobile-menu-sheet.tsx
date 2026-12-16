"use client";

import Link from "next/link";

import { ButtonLink } from "@/components/button-link";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { navLinks } from "@/lib/site";

interface MobileMenuSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Receives focus again when the menu closes. */
  triggerRef: React.RefObject<HTMLButtonElement | null>;
}

export default function MobileMenuSheet({
  open,
  onOpenChange,
  triggerRef,
}: MobileMenuSheetProps) {
  const close = () => onOpenChange(false);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" finalFocus={triggerRef}>
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
          <SheetDescription className="sr-only">
            Site navigation
          </SheetDescription>
        </SheetHeader>
        <nav aria-label="Mobile" className="px-4">
          <ul>
            {navLinks.map((link) => (
              <li key={link.href} className="border-b">
                <Link
                  href={link.href}
                  onClick={close}
                  className="block py-4 text-lg font-medium"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <ButtonLink
            href="/login"
            onClick={close}
            variant="outline"
            size="lg"
            className="mt-6 w-full"
          >
            Log in
          </ButtonLink>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
