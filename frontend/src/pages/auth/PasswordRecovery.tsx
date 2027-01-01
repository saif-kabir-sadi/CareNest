import { useEffect, useState, type FormEvent } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import api, { extractErrorMessage } from "@/api/client"
import { Button } from "@/components/ui/button"
import { Input, Label } from "@/components/ui/input"

export default function PasswordRecovery() {
  const location = useLocation()
  const navigate = useNavigate()
  const resetting = location.pathname === "/reset-password"
  const [token, setToken] = useState(() => new URLSearchParams(location.hash.slice(1)).get("token"))
  const [value, setValue] = useState("")
  const [pending, setPending] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (location.hash) {
      setToken(new URLSearchParams(location.hash.slice(1)).get("token"))
      navigate(location.pathname, { replace: true })
    }
  }, [location.hash, location.pathname, navigate])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setPending(true)
    try {
      if (resetting) await api.post("/auth/recovery/reset", { token, password: value })
      else await api.post("/auth/recovery", { email: value.trim() })
      setToken(null)
      setValue("")
      setSubmitted(true)
    } catch (failure) {
      setError(extractErrorMessage(failure, "Could not complete the request."))
    } finally {
      setPending(false)
    }
  }

  return <section className="mx-auto my-10 max-w-lg space-y-5 rounded-md border bg-card p-6 sm:p-8">
    <h1 className="text-2xl font-bold">{resetting ? "Choose a new password" : "Reset your patient password"}</h1>
    {submitted ? <p role="status" className="text-sm text-muted-foreground">
      {resetting ? "Your password is updated. Sign in with your new password."
        : "If a patient account exists for that email, a reset link will be sent."}
    </p> : resetting && !token ? <p className="text-sm text-muted-foreground">
      Open the link from your reset email or <Link className="underline" to="/recover-password">request a new link</Link>.
    </p> : <form className="grid gap-3" onSubmit={submit}>
      <Label htmlFor="recovery-input">{resetting ? "New password" : "Patient account email"}</Label>
      <Input id="recovery-input" type={resetting ? "password" : "email"} required value={value}
        autoComplete={resetting ? "new-password" : "email"} minLength={resetting ? 12 : undefined}
        maxLength={resetting ? 72 : 150} onChange={event => setValue(event.target.value)}/>
      {resetting && <p className="text-sm text-muted-foreground">Use at least 12 characters.</p>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button disabled={pending}>{resetting ? "Set password" : "Email a reset link"}</Button>
    </form>}
    <Link className="inline-block text-sm font-semibold text-primary hover:underline" to="/login">Back to sign in</Link>
  </section>
}
