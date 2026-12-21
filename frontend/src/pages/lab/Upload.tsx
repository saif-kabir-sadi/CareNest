import { useId, useRef, useState, type KeyboardEvent } from "react"
import { Link } from "react-router-dom"
import { useForm } from "react-hook-form"
import { useQueryClient } from "@tanstack/react-query"
import { FileUp, UploadCloud } from "lucide-react"
import { toast } from "sonner"
import api, { extractErrorMessage } from "@/api/client"
import { useRecords } from "@/lib/clinical"
import { useDebounce } from "@/hooks/useDebounce"
import { PageHeader } from "@/components/common/CommonKit"
import { Button } from "@/components/ui/button"
import { Input, NativeSelect, Textarea } from "@/components/ui/input"
import { cn } from "@/lib/utils"

interface Patient { id: number; fullName: string; email: string }
const types = ["application/pdf", "image/png", "image/jpeg"]
const flags = ["NORMAL","ABNORMAL","CRITICAL","PENDING_REVIEW"]

function PatientPicker({ patient, onSelect, disabled }: { patient?: Patient; onSelect: (patient?: Patient) => void; disabled: boolean }) {
  const id = useId()
  const [search, setSearch] = useState("")
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(-1)
  const term = useDebounce(search.trim())
  const query = useRecords<Patient>("/lab/patients", { search: term })
  const results = term === search.trim() ? (query.data ?? []).slice(0, 20) : []

  function select(value: Patient) {
    onSelect(value)
    setSearch("")
    setOpen(false)
    setIndex(-1)
  }
  function keydown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") { setOpen(false); setIndex(-1); return }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      setOpen(true)
      if (!results.length) return
      const offset = event.key === "ArrowDown" ? 1 : -1
      const next = Math.min(results.length - 1, Math.max(0, index + offset))
      setIndex(next)
      document.getElementById(id + "-" + next)?.scrollIntoView({ block: "nearest" })
    }
    if (event.key === "Enter" && open) {
      event.preventDefault()
      if (results[index]) select(results[index])
    }
  }
  return <div className="relative min-w-0 space-y-1" onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
  }}>
    <label htmlFor={id}>Patient</label>
    <Input id={id} role="combobox" aria-autocomplete="list" aria-expanded={open}
      aria-controls={id + "-options"} aria-activedescendant={open && results[index] ? id + "-" + index : undefined}
      disabled={disabled} placeholder="Search by name or email" value={patient ? patient.fullName + " · " + patient.email : search}
      onFocus={() => { setOpen(true); setIndex(-1) }} onKeyDown={keydown} onChange={e => {
        onSelect(undefined); setSearch(e.target.value); setOpen(true); setIndex(-1)
      }}/>
    {open && <div className="absolute z-20 w-full rounded-md border bg-popover p-1 shadow-lg">
      <ul id={id + "-options"} role="listbox" className="max-h-52 overflow-y-auto">
        {results.map((item, i) => <li key={item.id} role="option" aria-selected={i === index}
          id={id + "-" + i} onMouseDown={event => event.preventDefault()} onClick={() => select(item)}
          className={cn("cursor-pointer rounded-md p-2 text-sm hover:bg-accent", index === i && "bg-accent")}>
          <strong>{item.fullName}</strong><p className="break-all text-muted-foreground">{item.email}</p></li>)}
      </ul>
      {!results.length && <p role="status" className="p-2 text-sm">
        {query.isError ? "Could not load patients." : query.isPending || term !== search.trim() ? "Searching…" : "No matching patients."}
      </p>}
    </div>}
  </div>
}

const defaults = { testName: "", testCategory: "", resultSummary: "", referenceRange: "", remarks: "", statusFlag: "NORMAL" }
export default function UploadReport() {
  const form = useForm({ defaultValues: defaults })
  const client = useQueryClient()
  const [patient, setPatient] = useState<Patient>()
  const [file, setFile] = useState<File>()
  const input = useRef<HTMLInputElement>(null)
  const { isSubmitting, errors } = form.formState

  function accept(next?: File) {
    if (!next) return
    if (!types.includes(next.type) || next.size === 0 || next.size > 10 * 1024 * 1024) {
      form.setError("root", { message: "Choose a PDF, PNG or JPG file up to 10 MB." })
      return
    }
    form.clearErrors("root")
    setFile(next)
  }

  return <><PageHeader title="Upload lab report" actions={<Button variant="outline" asChild><Link to="/lab/reports">Hospital reports</Link></Button>}/>
    <form className="grid min-w-0 gap-5 xl:grid-cols-[3fr_2fr]" onSubmit={form.handleSubmit(async values => {
      if (!patient || !file || !values.testName.trim()) {
        form.setError("root", { message: "Choose a patient and report file, and enter the test name." })
        return
      }
      const data = new FormData()
      data.set("patientId", String(patient.id))
      data.set("file", file)
      Object.entries(values).forEach(([key, value]) => data.set(key, value.trim()))
      try {
        await api.post("/lab/reports", data)
        void client.invalidateQueries({ queryKey: ["clinical"] })
        form.reset()
        setPatient(undefined)
        setFile(undefined)
        if (input.current) input.current.value = ""
        toast.success("Report uploaded")
      } catch (error) { form.setError("root", { message: extractErrorMessage(error, "Report upload failed.") }) }
    })}>
      <fieldset disabled={isSubmitting} className="grid min-w-0 gap-3 rounded-md border bg-card p-5">
        <PatientPicker patient={patient} disabled={isSubmitting} onSelect={setPatient}/>
        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          <label>Test name<Input required {...form.register("testName")}/></label>
          <label>Category<Input {...form.register("testCategory")}/></label>
          <label>Result status<NativeSelect {...form.register("statusFlag")}>{flags.map(flag =>
            <option key={flag} value={flag}>{flag.replaceAll("_", " ")}</option>)}</NativeSelect></label>
          <label>Reference range<Input {...form.register("referenceRange")}/></label>
        </div>
        <label>Result summary<Textarea rows={3} {...form.register("resultSummary")}/></label>
        <label>Remarks<Textarea rows={2} {...form.register("remarks")}/></label>
      </fieldset>
      <section className="min-w-0 space-y-4 self-start rounded-md border bg-card p-5">
        <div className="grid min-w-0 justify-items-center gap-3 rounded-md border border-dashed border-primary/50 bg-accent/40 p-5 text-center"
          onDragOver={event => event.preventDefault()} onDrop={event => {
            event.preventDefault()
            if (!isSubmitting) accept(event.dataTransfer.files[0])
          }}>
          <UploadCloud size={28} className="text-primary"/>
          <p className="font-semibold">Drop a report here</p><p className="text-sm text-muted-foreground">PDF, PNG or JPG up to 10 MB</p>
          <input ref={input} hidden type="file" accept={types.join(",")} onChange={e => { accept(e.target.files?.[0]); e.target.value = "" }}/>
          <Button type="button" disabled={isSubmitting} variant="outline" onClick={() => input.current?.click()}>Choose file</Button>
        </div>
        {file && <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-md border p-3">
          <FileUp size={16}/><span className="min-w-0 flex-1 break-all text-sm">{file.name}</span>
          <Button type="button" disabled={isSubmitting} size="sm" variant="ghost" onClick={() => setFile(undefined)}>Remove file</Button>
        </div>}
        {errors.root && <p role="alert" className="text-sm text-destructive">{errors.root.message}</p>}
        <Button className="w-full" disabled={isSubmitting}>{isSubmitting ? "Uploading…" : "Upload report"}</Button>
      </section>
    </form></>
}
