"use client";

import { Dialog as Primitive } from "@base-ui/react/dialog";
import { cn } from "@/src/lib/utils";

export const Dialog = Primitive.Root;
export const DialogClose = Primitive.Close;
export const DialogTitle = Primitive.Title;
export const DialogDescription = Primitive.Description;

export function DialogContent({ className, ...props }: Primitive.Popup.Props) {
  return (
    <Primitive.Portal>
      <Primitive.Backdrop className="fixed inset-0 z-40 bg-black/75" />
      <Primitive.Popup
        {...props}
        className={cn(
          "fixed top-1/2 left-1/2 z-50 max-h-[95dvh] w-[calc(100%-1rem)] max-w-lg -translate-1/2 overflow-y-auto rounded-2xl border border-neutral-600 bg-neutral-950 p-4 text-white shadow-2xl sm:p-6",
          className,
        )}
      />
    </Primitive.Portal>
  );
}
