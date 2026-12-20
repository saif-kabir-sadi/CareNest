import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"
import * as Modal from "@radix-ui/react-dialog"
import { X } from "lucide-react"

export const Dialog = Modal.Root
export const DialogPortal = Modal.Portal
export const DialogTrigger = Modal.Trigger
export const DialogClose = Modal.Close

export function DialogOverlay({ className, ...props }: ComponentProps<typeof Modal.Overlay>) {
  return <Modal.Overlay className={cn("fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm", className)} {...props} />
}

export function DialogContent({ children, className, ...props }: ComponentProps<typeof Modal.Content>) {
  return (
    <DialogPortal>
      <DialogOverlay />
      <Modal.Content
        className={cn("fixed top-1/2 left-1/2 z-50 grid min-w-0 w-[calc(100%-2rem)] max-w-xl max-h-[90dvh] -translate-1/2 gap-4 overflow-y-auto rounded-md border bg-card p-5 text-card-foreground shadow-xl [&>*]:min-w-0", className)}
        {...props}
      >
        {children}
        <DialogClose aria-label="Close" className="absolute right-3 top-3 rounded-md p-2 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none">
          <X className="size-4" />
        </DialogClose>
      </Modal.Content>
    </DialogPortal>
  )
}

export function DialogHeader({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("grid min-w-0 gap-1 pr-8", className)} {...props} />
}

export function DialogFooter({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex min-w-0 flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)} {...props} />
}

export function DialogTitle({ className, ...props }: ComponentProps<typeof Modal.Title>) {
  return <Modal.Title className={cn("break-words text-lg font-semibold", className)} {...props} />
}

export function DialogDescription({ className, ...props }: ComponentProps<typeof Modal.Description>) {
  return <Modal.Description className={cn("break-words text-sm text-muted-foreground", className)} {...props} />
}
