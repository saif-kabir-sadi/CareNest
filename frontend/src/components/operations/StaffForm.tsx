import { useForm, type SubmitHandler } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { extractErrorMessage } from "@/api/client"

export interface Staff { fullName: string; email: string; phone: string; password: string }
export interface StaffRecord extends Omit<Staff, "password"> { id: number; active: boolean }

export function StaffForm({ submit, action }: { submit: SubmitHandler<Staff>; action: string }) {
  const form = useForm<Staff>({ defaultValues: { fullName: "", email: "", phone: "", password: "" } })
  return <form className="grid min-w-0 gap-3" onSubmit={form.handleSubmit(async values => {
    try { await submit(values); form.reset() }
    catch (error) { form.setError("root", { message: extractErrorMessage(error, "Could not create account.") }) }
  })}>
    <label>Full name<Input required maxLength={120} {...form.register("fullName")}/></label>
    <label>Email<Input required type="email" {...form.register("email")}/></label>
    <label>Phone (optional)<Input type="tel" maxLength={30} {...form.register("phone")}/></label>
    <label>Password<Input required type="password" autoComplete="new-password" minLength={6} maxLength={100} {...form.register("password")}/></label>
    {form.formState.errors.root && <p role="alert" className="text-sm text-destructive">{form.formState.errors.root.message}</p>}
    <Button disabled={form.formState.isSubmitting}>{action}</Button>
  </form>
}
