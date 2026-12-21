import { useQuery } from "@tanstack/react-query"
import api from "@/api/client"

export interface Hospital {
  id: number
  name: string
  city: string
  code: string
  phone: string
  address: string
  description: string
  emergencyAvailable: boolean
}
export interface Doctor {
  id: number
  fullName: string
  specialization: string
  qualification: string
  experienceYears: number
  consultationFee: number
  chamberRoom: string
  bio: string
}
export interface Schedule { id: number; dayOfWeek: string; startTime: string; endTime: string }
export interface Slot { startTime: string; endTime: string; capacity: number; bookedCount: number; available: boolean }
export interface Page<T> { content: T[]; totalElements: number; totalPages: number }

export function useCatalog<T>(path: string, params: Record<string, string | number> = {}, enabled = true) {
  return useQuery({
    queryKey: ["catalog", path, params],
    enabled,
    queryFn: async ({ signal }) => (await api.get<T>("/public/" + path, { params, signal })).data,
  })
}
