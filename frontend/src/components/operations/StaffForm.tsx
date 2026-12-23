import { useId, useState } from "react"
import { Eye, EyeOff } from "lucide-react"
import { useForm, type SubmitHandler } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Input, Label } from "@/components/ui/input"
import { extractErrorMessage } from "@/api/client"
import { cn } from "@/lib/utils"

export interface Staff { fullName: string; email: string; phone: string; password: string }
export interface StaffRecord extends Omit<Staff, "password"> { id: number; active: boolean }

export function StaffForm({ submit, action, columns = false }: {
  submit: SubmitHandler<Staff>
  action: string
  columns?: boolean
}) {
  const id = useId()
  const [showPassword, setShowPassword] = useState(false)
  const form = useForm<Staff>({ defaultValues: { fullName: "", email: "", phone: "", password: "" } })
  const { errors, isSubmitting } = form.formState
  return (
    <form className="min-w-0" onSubmit={form.handleSubmit(async values => {
      form.clearErrors("root")
      try {
        await submit(values)
        form.reset()
        setShowPassword(false)
      } catch (error) {
        form.setError("root", { message: extractErrorMessage(error, "Could not create account.") })
      }
    })}>
      <fieldset disabled={isSubmitting} className={cn("grid min-w-0 gap-4", columns && "sm:grid-cols-2")}>
        <div className="grid min-w-0 gap-1.5">
          <Label htmlFor={id + "-name"}>Full name</Label>
          <Input id={id + "-name"} className="h-11" required maxLength={120} {...form.register("fullName")}/>
        </div>
        <div className="grid min-w-0 gap-1.5">
          <Label htmlFor={id + "-email"}>Email address</Label>
          <Input id={id + "-email"} className="h-11" required type="email" {...form.register("email")}/>
        </div>
        <div className="grid min-w-0 gap-1.5">
          <Label htmlFor={id + "-phone"}>Phone <span className="font-normal text-muted-foreground">(optional)</span></Label>
          <Input id={id + "-phone"} className="h-11" type="tel" maxLength={30} {...form.register("phone")}/>
        </div>
        <div className="grid min-w-0 gap-1.5">
          <Label htmlFor={id + "-password"}>Password</Label>
          <div className="relative min-w-0">
            <Input id={id + "-password"} className="h-11 pr-11" required type={showPassword ? "text" : "password"}
              autoComplete="new-password" minLength={6} maxLength={100} aria-describedby={id + "-password-help"} {...form.register("password")}/>
            <Button type="button" variant="ghost" size="icon" className="absolute top-1 right-1"
              aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(value => !value)}>
              {showPassword ? <EyeOff aria-hidden="true"/> : <Eye aria-hidden="true"/>}
            </Button>
          </div>
          <p id={id + "-password-help"} className="text-xs text-muted-foreground">Use at least 6 characters.</p>
        </div>
      </fieldset>
      {errors.root && <p role="alert" className="mt-4 rounded-md border border-destructive/25 bg-destructive/5 p-3 text-sm text-destructive">{errors.root.message}</p>}
      <div className={cn("mt-4", columns && "flex justify-end border-t pt-4")}>
        <Button className={cn("min-h-10", columns ? "w-full sm:w-auto" : "w-full")} disabled={isSubmitting}>
          {isSubmitting ? "Creating account…" : action}
        </Button>
      </div>
    </form>
  )
}
