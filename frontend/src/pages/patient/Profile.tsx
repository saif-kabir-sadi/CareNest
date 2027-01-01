import { useState } from "react"
import { useSearchParams } from "react-router-dom"
import { googleSignInPath, useAuthOptions } from "@/context/AuthContext"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { useQueryClient } from "@tanstack/react-query"
import api, { extractErrorMessage } from "@/api/client"
import { useRecord } from "@/lib/clinical"
import { PageHeader } from "@/components/common/CommonKit"
import { QueryState } from "@/components/clinical/Records"
import { Input, Label, Textarea } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

const schema = z.object({
  fullName: z.string().trim().min(1, "Enter your full name").max(120), phone: z.string().max(30),
  gender: z.string(), dateOfBirth: z.string(), bloodGroup: z.string(), address: z.string(),
  allergies: z.string(), chronicConditions: z.string(), emergencyContactName: z.string(), emergencyContactPhone: z.string().max(30),
})
type Profile = z.infer<typeof schema>
const labels: Record<keyof Profile,string> = { fullName: "Full name", phone: "Phone", gender: "Gender",
  dateOfBirth: "Date of birth", bloodGroup: "Blood group", address: "Address", allergies: "Allergies",
  chronicConditions: "Chronic conditions", emergencyContactName: "Emergency contact name", emergencyContactPhone: "Emergency contact phone" }

function ProfileForm({ data }: { data: Profile }) {
  const defaults = { ...data }
  const keys = Object.keys(labels) as (keyof Profile)[]
  for (const key of keys) defaults[key] = data[key] ?? ""
  const form = useForm({ resolver: zodResolver(schema), defaultValues: defaults })
  const client = useQueryClient()
  return <form className="grid min-w-0 gap-4 rounded-md border bg-card p-5 sm:grid-cols-2" onSubmit={form.handleSubmit(async values => {
    try {
      await api.put("/patient/profile", { ...values, dateOfBirth: values.dateOfBirth || null })
      await client.invalidateQueries({ queryKey: ["clinical"] })
      toast.success("Health profile saved")
    } catch (err) { toast.error(extractErrorMessage(err, "Profile update failed")) }
  })}>{keys.map(key => <div key={key} className="grid gap-1"><Label htmlFor={key}>{labels[key]}</Label>
    {["allergies","chronicConditions","address"].includes(key) ? <Textarea id={key} {...form.register(key)}/> :
      <Input id={key} type={key === "dateOfBirth" ? "date" : "text"} {...form.register(key)}/>}
    {form.formState.errors[key] && <small role="alert">{form.formState.errors[key]?.message}</small>}
  </div>)}<Button disabled={form.formState.isSubmitting}>Save health profile</Button></form>
}
function GoogleLinkForm() {
  const [password, setPassword] = useState("")
  const [pending, setPending] = useState(false)
  const [params] = useSearchParams()
  return <section className="mt-5 space-y-3 rounded-md border bg-card p-5" aria-labelledby="google-account-title">
    <h2 id="google-account-title" className="font-bold">Google sign-in</h2>
    {params.get("google") === "linked" && <p role="status" className="text-sm text-muted-foreground">Google account linked.</p>}
    <p className="text-sm text-muted-foreground">Link a Google account that uses the same email as your CareNest account.</p>
    <form className="grid max-w-sm gap-2" onSubmit={async event => {
      event.preventDefault()
      setPending(true)
      try {
        await api.post("/auth/google/link", { password })
        window.location.assign(googleSignInPath)
      } catch (error) {
        toast.error(extractErrorMessage(error, "Unable to link your Google account."))
        setPending(false)
      }
    }}>
      <Label htmlFor="google-link-password">Current CareNest password</Label>
      <Input id="google-link-password" type="password" autoComplete="current-password" required value={password}
        onChange={event => setPassword(event.target.value)} disabled={pending}/>
      <Button disabled={pending || !password} variant="outline">Link Google account</Button>
    </form>
  </section>
}

export default function Profile() {
  const query = useRecord<Profile>("/patient/profile")
  const options = useAuthOptions()
  return <><PageHeader title="Health profile"/>
    <QueryState query={query}>{query.data && <ProfileForm data={query.data}/>}</QueryState>
    {options.data?.googleEnabled && <GoogleLinkForm/>}
  </>
}
