import { Link, useLocation, useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { ShieldCheck, CalendarDays } from "lucide-react"
import { CareNestHospitalIllustration } from "@/components/brand/CareNestBrand"
import { Button } from "@/components/ui/button"
import { Input, Label } from "@/components/ui/input"
import { getDashboardPathForRole, useAuth } from "@/context/AuthContext"
import { loginSchema, registerSchema } from "@/lib/schemas"
import { extractErrorMessage } from "@/api/client"

const demoAccounts = [
  ["Patient", "patient"], ["Doctor", "doctor"], ["Committee", "committee"],
  ["Lab assistant", "lab"], ["Admin", "admin"],
]

export function AuthScreen({ signup = false }: { signup?: boolean }) {
  const { login, registerPatient } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const returnTo = location.state?.returnTo
  const form = useForm({
    resolver: zodResolver(signup ? registerSchema : loginSchema.extend({
      fullName: registerSchema.shape.fullName.optional(), phone: registerSchema.shape.phone.optional(),
    })),
    defaultValues: { email: "", password: "", fullName: "", phone: "" },
  })
  const { errors, isSubmitting } = form.formState
  const submit = form.handleSubmit(async values => {
    try {
      const user = signup ? await registerPatient(values) : await login(values.email, values.password)
      toast.success(signup ? "Your patient account is ready." : "Signed in.")
      navigate(user.role === "PATIENT" && typeof returnTo === "string" && /^\/hospitals\/\d+$/.test(returnTo)
        ? returnTo : getDashboardPathForRole(user.role), { replace: true })
    } catch (error) {
      form.setError("root", { message: extractErrorMessage(error, "Please try again.") })
    }
  })
  const fields = [
    { name: "fullName", label: "Full name", type: "text", auto: "name" },
    { name: "email", label: "Email address", type: "email", auto: "email" },
    { name: "phone", label: "Phone (optional)", type: "tel", auto: "tel" },
    { name: "password", label: "Password", type: "password", auto: signup ? "new-password" : "current-password" },
  ] as const
  return <div className="grid min-h-[calc(100dvh-4.25rem)] min-w-0 items-stretch lg:grid-cols-12">
    <aside className="hidden min-w-0 flex-col justify-between bg-[#102a43] p-10 text-white lg:col-span-7 lg:flex xl:p-16">
      <div className="flex items-center gap-2 text-sm font-semibold text-teal-200"><ShieldCheck size={18}/>CareNest hospital network</div>
      <div><h2 className="max-w-md text-5xl font-bold leading-tight">Your care, from booking to follow-up.</h2>
        <CareNestHospitalIllustration variant="dark" className="mt-8" /></div>
      <div className="flex items-center gap-2 text-sm text-slate-200"><CalendarDays size={18}/>Hospital schedules and appointment tokens</div>
    </aside>
    <section className="grid min-w-0 place-items-center py-8 lg:col-span-5 lg:px-6">
      <div className="w-full max-w-md space-y-5 rounded-md border bg-card p-5 shadow-sm sm:p-8">
        <h1 className="text-3xl font-bold">{signup ? "Create patient account" : "Sign in to CareNest"}</h1>
        <form noValidate onSubmit={submit} className="grid gap-4">
          {fields.filter(field => signup || field.name === "email" || field.name === "password").map(field =>
            <div key={field.name} className="grid gap-1.5">
              <Label htmlFor={field.name}>{field.label}</Label>
              <Input id={field.name} type={field.type} autoComplete={field.auto} {...form.register(field.name)}
                aria-invalid={!!errors[field.name]} aria-describedby={errors[field.name] ? field.name + "-error" : undefined}/>
              {errors[field.name] && <small role="alert" id={field.name + "-error"} className="text-destructive">{errors[field.name]?.message}</small>}
            </div>)}
          {errors.root && <p role="alert" className="text-sm text-destructive">{errors.root.message}</p>}
          <Button disabled={isSubmitting}>{isSubmitting ? "Please wait…" : signup ? "Create account" : "Sign in"}</Button>
        </form>
        {!signup && <fieldset className="flex flex-wrap gap-2"><legend className="mb-2 text-xs font-semibold">Try a demo account</legend>
          {demoAccounts.map(([label, key]) => <Button key={key} variant="outline" size="sm" onClick={() => {
            form.reset({ email: key + "@carenest.local", password: key + "123" })
          }}>{label}</Button>)}</fieldset>}
        <Link className="text-sm font-semibold text-primary underline" state={{ returnTo }} to={signup ? "/login" : "/register"}>
          {signup ? "Already registered? Sign in" : "Create a patient account"}</Link>
      </div>
    </section>
  </div>
}
