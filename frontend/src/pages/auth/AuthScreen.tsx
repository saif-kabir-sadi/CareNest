import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "motion/react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import {
  ArrowLeft, ArrowRight, Building2, CalendarDays, Eye, EyeOff, FileText,
  FlaskConical, HeartPulse, LockKeyhole, Mail, ShieldCheck, Stethoscope,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input, Label } from "@/components/ui/input"
import { getDashboardPathForRole, googleSignInPath, useAuth, useAuthOptions } from "@/context/AuthContext"
import { loginSchema, registerSchema } from "@/lib/schemas"
import { extractErrorMessage } from "@/api/client"

const demoAccounts = [
  ["Patient", "patient", HeartPulse], ["Doctor", "doctor", Stethoscope], ["Committee", "committee", Building2],
  ["Lab assistant", "lab", FlaskConical], ["Admin", "admin", ShieldCheck],
] as const

export default function AuthScreen() {
  const { login, registerPatient, user, loading } = useAuth()
  const options = useAuthOptions()
  const minimum = options.data?.minimumPasswordLength ?? 6
  const google = new URLSearchParams(useLocation().search).get("google")
  const [showPassword, setShowPassword] = useState(false)
  const [selectedDemo, setSelectedDemo] = useState<string>()
  const navigate = useNavigate()
  const location = useLocation()
  const signup = location.pathname === "/register"
  const reducedMotion = useReducedMotion()
  const title = useRef<HTMLHeadingElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const previousMode = useRef(signup)
  const [formHeight, setFormHeight] = useState<number>()
  const returnTo = location.state?.returnTo
  const form = useForm({
    resolver: zodResolver(signup ? registerSchema.extend({
      password: registerSchema.shape.password.min(minimum, "Use at least " + minimum + " characters."),
    }) : loginSchema.extend({
      fullName: registerSchema.shape.fullName.optional(), phone: registerSchema.shape.phone.optional(),
    })),
    defaultValues: { email: "", password: "", fullName: "", phone: "" },
  })
  const { errors, isSubmitting } = form.formState
  const { getValues, reset } = form

  useEffect(() => {
    if (google === "complete" && user) navigate(getDashboardPathForRole(user.role), { replace: true })
  }, [google, navigate, user])

  useLayoutEffect(() => {
    if (previousMode.current === signup) return
    previousMode.current = signup
    reset({ email: getValues("email"), password: "", fullName: "", phone: "" })
    setShowPassword(false)
    setSelectedDemo(undefined)
    title.current?.focus({ preventScroll: true })
  }, [getValues, reset, signup])

  useLayoutEffect(() => {
    const panel = content.current
    if (!panel) return
    const measure = () => setFormHeight(Math.ceil(panel.getBoundingClientRect().height))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(panel)
    return () => observer.disconnect()
  }, [])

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
  return (
    <div className="mx-auto min-w-0 max-w-6xl py-6 sm:py-10">
      <Link to="/" className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary">
        <ArrowLeft size={16} aria-hidden="true"/> Back to CareNest
      </Link>
      <div className="grid min-w-0 overflow-hidden rounded-md border bg-card shadow-sm lg:grid-cols-[1fr_1fr]">
        <aside className="relative hidden min-w-0 flex-col overflow-hidden bg-[#103632] text-white lg:flex">
          <div className="relative flex min-h-72 flex-1 flex-col justify-end">
            <img src={import.meta.env.BASE_URL + "care-consultation.webp"} alt=""
              className="absolute inset-0 size-full object-cover object-center"/>
            <div className="absolute inset-0 bg-linear-to-t from-[#0c2927] via-[#0c2927]/35 to-transparent"/>
            <div className="relative px-8 pt-36 pb-7 xl:px-12">
              <p className="mb-2 text-sm font-bold text-teal-200">CareNest patient care</p>
              <h2 className="max-w-sm text-3xl leading-tight font-extrabold tracking-tight xl:text-4xl">
                {signup ? "Your first visit starts here." : "Your next visit and follow-up, together."}
              </h2>
            </div>
          </div>
          <ul className="grid gap-4 border-t border-white/15 p-8 text-sm font-medium text-teal-50 xl:px-12">
            <li className="flex items-center gap-3"><CalendarDays className="size-5 shrink-0 text-teal-200" aria-hidden="true"/> Book visits and see your appointment token</li>
            <li className="flex items-center gap-3"><FileText className="size-5 shrink-0 text-teal-200" aria-hidden="true"/> Access prescriptions and lab reports</li>
          </ul>
        </aside>
        <section aria-labelledby="auth-title" className="min-w-0 bg-[#fffdf9] px-5 py-6 sm:px-10 sm:py-9 dark:bg-card">
          <nav aria-label="Account options" className="mb-6 grid grid-cols-2 gap-1 rounded-md border bg-muted p-1 text-center text-sm font-semibold">
            <Link to="/login" state={{ returnTo }} aria-current={!signup ? "page" : undefined}
              className="rounded-sm px-1 py-2 text-muted-foreground hover:text-foreground aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:shadow-sm">Sign in</Link>
            <Link to="/register" state={{ returnTo }} aria-current={signup ? "page" : undefined}
              className="rounded-sm px-1 py-2 text-muted-foreground hover:text-foreground aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:shadow-sm">Register</Link>
          </nav>
          <motion.div initial={false} animate={{ height: reducedMotion ? "auto" : formHeight ?? "auto" }}
            transition={{ duration: reducedMotion ? 0 : 0.22, ease: "easeOut" }}>
            <div ref={content} className="flow-root min-w-0">
              <motion.div key={signup ? "register" : "login"}
                initial={reducedMotion ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.2, ease: "easeOut" }}>
                <header className="mb-5 space-y-2">
                  <h1 ref={title} tabIndex={-1} id="auth-title" className="outline-none text-2xl font-extrabold tracking-tight sm:text-3xl">{signup ? "Create your patient account" : "Sign in to CareNest"}</h1>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {signup ? "Book appointments and access your prescriptions and lab reports after your visit." : "Use your account to open your patient or staff portal."}
                  </p>
                </header>
                <form noValidate onSubmit={submit} className="grid min-w-0 gap-4">
                  {fields.filter(field => signup || field.name === "email" || field.name === "password").map(field => {
                    const password = field.name === "password"
                    const Icon = password ? LockKeyhole : field.name === "email" ? Mail : null
                    const helpId = field.name + "-help"
                    const errorId = field.name + "-error"
                    return (
                      <div key={field.name} className="grid min-w-0 gap-1.5">
                        <Label htmlFor={field.name}>{field.label}</Label>
                        <div className="relative min-w-0">
                          {Icon && <Icon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true"/>}
                          <Input id={field.name} type={password && showPassword ? "text" : field.type} autoComplete={field.auto}
                            className={`h-11 bg-card ${Icon ? "pl-9" : ""} ${password ? "pr-11" : ""}`}
                            {...form.register(field.name, { onChange: () => setSelectedDemo(undefined) })}
                            aria-required={field.name !== "phone"} aria-invalid={!!errors[field.name]}
                            aria-describedby={errors[field.name] ? errorId : signup && password ? helpId : undefined}/>
                          {password && <Button type="button" variant="ghost" size="icon"
                            className="absolute top-1/2 right-1 -translate-y-1/2"
                            onClick={() => setShowPassword(current => !current)} aria-label={showPassword ? "Hide password" : "Show password"}>
                            {showPassword ? <EyeOff aria-hidden="true"/> : <Eye aria-hidden="true"/>}
                          </Button>}
                        </div>
                        {errors[field.name] ? <small role="alert" id={errorId} className="text-destructive">{errors[field.name]?.message}</small> :
                          signup && password && <small id={helpId} className="text-muted-foreground">Use at least {minimum} characters.</small>}
                      </div>
                    )
                  })}
                  {errors.root && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{errors.root.message}</p>}
                  <Button disabled={isSubmitting} className="h-11 bg-[#096454] text-white hover:bg-[#084d40]">
                    {isSubmitting ? "Please wait." : signup ? "Create account" : "Sign in"} <ArrowRight aria-hidden="true"/>
                  </Button>
                </form>
                {!signup && options.data?.passwordRecoveryEnabled &&
                  <Link to="/recover-password" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
                    Forgot patient password?
                  </Link>}
                {options.data?.googleEnabled && <div className="mt-4 space-y-2">
                  <Button asChild variant="outline" className="h-11 w-full bg-card"><a href={googleSignInPath}>Continue with Google</a></Button>
                  {google === "failed" && <p role="alert" className="text-sm text-destructive">
                    Google sign-in could not finish. If you already have a patient account, sign in with your password and link Google in Health profile.
                  </p>}
                  {google === "complete" && loading && <p role="status" className="text-sm text-muted-foreground">Opening your dashboard.</p>}
                </div>}
                {!signup && options.data?.demoEnabled && <fieldset className="mt-6 min-w-0 rounded-md border bg-muted/45 p-3 sm:p-4">
                  <legend className="px-1 text-sm font-bold">Try a demo account</legend>
                  <p className="mb-3 text-xs leading-relaxed text-muted-foreground">Choose a role to fill the sign-in form with its demo credentials.</p>
                  <div className="flex min-w-0 flex-wrap gap-2">
                    {demoAccounts.map(([label, key, Icon]) => <Button key={key} type="button" variant={selectedDemo === key ? "secondary" : "outline"}
                      size="sm" className="bg-card" aria-pressed={selectedDemo === key} disabled={isSubmitting}
                      onClick={() => {
                        setSelectedDemo(key)
                        setShowPassword(false)
                        form.reset({ email: key + "@carenest.local", password: key + "123" })
                      }}><Icon aria-hidden="true"/>{label}</Button>)}
                  </div>
                </fieldset>}
              </motion.div>
            </div>
          </motion.div>
        </section>
      </div>
    </div>
  )
}
