import { useQuery } from "@tanstack/react-query"
import { toast } from "sonner"
import api, { downloadAuthenticatedFile, extractErrorMessage } from "@/api/client"
import { useAuth } from "@/context/AuthContext"
import type { Page } from "./catalog"

export interface Visit {
  id: number; tokenNumber: number; doctorName: string; patientName: string; patientEmail: string
  hospitalName: string; specialization: string; appointmentDate: string; startTime: string; endTime: string
  status: string; symptoms: string; hasPrescription: boolean
}
export interface Report {
  id: number; patientName: string; testName: string; hospitalName: string; resultSummary: string; referenceRange: string
  statusFlag: string; contentType: string; fileName: string; testCategory: string
}
export interface Medication { name: string; dosage: string; frequency: string; duration: string; instruction: string }
export interface Rx {
  id: number; diagnosis: string; clinicalNotes: string; doctorName: string; patientName: string; appointmentDate: string
  hospitalName: string; hospitalAddress: string; hospitalPhone: string; doctorSpecialization: string; doctorQualification: string
  lifestyleGuidelines: string; dietaryAdvice: string; precautions: string; recommendedTests: string; followUpDate: string; medications: Medication[]
}
export const careFields = {
  lifestyleGuidelines: "Daily routine", dietaryAdvice: "Dietary advice", precautions: "Precautions",
  recommendedTests: "Recommended tests", followUpDate: "Follow-up date",
} as const
export const statuses = ["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"]

export function upcomingVisits(visits: Visit[], now = new Date()) {
  return visits.filter(visit => ["PENDING", "CONFIRMED", "IN_PROGRESS"].includes(visit.status) &&
    new Date(visit.appointmentDate + "T" + visit.endTime) >= now
  ).sort((first, second) =>
    (first.appointmentDate + first.startTime).localeCompare(second.appointmentDate + second.startTime)
  )
}

export function useRecord<T>(path: string) {
  const { user } = useAuth()
  return useQuery({ queryKey: ["clinical", user?.id, path], queryFn: async ({ signal }) =>
    (await api.get<T>(path, { signal })).data })
}

export function useRecords<T>(path: string, params: Record<string, string> = {}) {
  const { user } = useAuth()
  return useQuery({ queryKey: ["clinical", user?.id, path, params], queryFn: async ({ signal }) => {
    const items: T[] = []
    let page = 0
    while (true) {
      const { data } = await api.get<Page<T>>(path, { params: { ...params, page, size: 50 }, signal })
      items.push(...data.content)
      if (++page >= data.totalPages) return items
    }
  } })
}
export function download(path: string, name: string) {
  return downloadAuthenticatedFile(path, name).catch((error: unknown) => toast.error(extractErrorMessage(error, "Download failed.")))
}
