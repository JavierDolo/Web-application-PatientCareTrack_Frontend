"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { AuthGuard } from "@/components/auth-guard"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { apiClient, type PatientSummary } from "@/lib/api-client"
import { Search } from "lucide-react"
import { toast } from "sonner"

export default function UserDashboardPage() {
  const router = useRouter()
  const [patients, setPatients] = useState<PatientSummary[]>([])
  const [filteredPatients, setFilteredPatients] = useState<PatientSummary[]>([])
  const [searchId, setSearchId] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
    const token = localStorage.getItem("authToken")
    if (token) {
      loadPatients()
    } else {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (searchId.trim() === "") {
      setFilteredPatients(patients)
    } else {
      const filtered = patients.filter((p) => p.id.toString().includes(searchId))
      setFilteredPatients(filtered)
    }
  }, [searchId, patients])

  const loadPatients = async () => {
    try {
      const data = await apiClient.getMyPatients()
      setPatients(data)
      setFilteredPatients(data)
    } catch (error) {
      toast.error("Error al cargar pacientes")
      console.error("Error loading patients:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  const getPatientAvatar = (patient: PatientSummary): string => {
    // Legacy patients (1-4) use hardcoded avatars
    const legacyAvatars: Record<number, string> = {
      1: "/images/avatar2.png",
      2: "/images/avatar1.png",
      3: "/images/avatar4.png",
      4: "/images/avatar3.png",
    }

    if (legacyAvatars[patient.id]) {
      return legacyAvatars[patient.id]
    }

    // New patients use imageUrl from backend
    return patient.imageUrl || "/placeholder.svg"
  }

  if (!isMounted) {
    return null
  }

  return (
    <AuthGuard>
      <div className="relative min-h-screen">
        <div
          className="fixed inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/images/medical_bg.jpg')" }}
        />
        <div className="fixed inset-0 bg-white/85" />
        <div className="relative z-10 min-h-screen">
          <Navbar />
          <main className="container mx-auto p-6">
            <div className="mb-8">
              <h1 className="mb-2 text-3xl font-bold">Mis Pacientes</h1>
              <p className="text-muted-foreground">Gestiona los registros diarios de tus pacientes asignados</p>
            </div>

            <div className="mb-6 flex items-center gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Buscar por ID de paciente..."
                  value={searchId}
                  onChange={(e) => setSearchId(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <p className="text-muted-foreground">Cargando pacientes...</p>
              </div>
            ) : filteredPatients.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <p className="mb-2 text-lg font-medium">No se encontraron pacientes</p>
                <p className="text-muted-foreground">
                  {searchId ? "Intenta con un ID diferente" : "No tienes pacientes asignados"}
                </p>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredPatients.map((patient) => (
                  <Card key={patient.id} className="overflow-hidden transition-shadow hover:shadow-md">
                    <CardHeader className="pb-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-12 w-12">
                          <AvatarImage src={getPatientAvatar(patient) || "/placeholder.svg"} alt={patient.nombre} />
                          <AvatarFallback>{getInitials(patient.nombre)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 overflow-hidden">
                          <CardTitle className="text-base truncate">{patient.nombre}</CardTitle>
                          <p className="text-sm text-muted-foreground">ID: {patient.id}</p>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-col gap-2">
                        <Button
                          className="w-full"
                          variant="default"
                          onClick={() => router.push(`/user/patients/${patient.id}/record`)}
                        >
                          Nuevo Registro
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </AuthGuard>
  )
}
