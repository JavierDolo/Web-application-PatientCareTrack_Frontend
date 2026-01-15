"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { AuthGuard } from "@/components/auth-guard"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { apiClient, type PatientDetail } from "@/lib/api-client"
import { ArrowLeft, FileText } from "lucide-react"
import { toast } from "sonner"

export default function PatientDetailPage() {
  const router = useRouter()
  const params = useParams()
  const patientId = Number(params.id)
  const [patient, setPatient] = useState<PatientDetail | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
    const token = localStorage.getItem("token")
    if (token && patientId) {
      loadPatient()
    } else {
      setIsLoading(false)
    }
  }, [patientId])

  const loadPatient = async () => {
    try {
      const data = await apiClient.getMyPatient(patientId)
      setPatient(data)
    } catch (error) {
      toast.error("Error al cargar datos del paciente")
      console.error("Error loading patient:", error)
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

  const getPatientAvatar = (patient: PatientDetail): string => {
    const legacyAvatars: Record<number, string> = {
      1: "/images/avatar2.png",
      2: "/images/avatar1.png",
      3: "/images/avatar4.png",
      4: "/images/avatar3.png",
    }

    if (legacyAvatars[patient.id]) {
      return legacyAvatars[patient.id]
    }

    return patient.imageUrl || "/placeholder.svg"
  }

  if (!isMounted) {
    return null
  }

  if (isLoading) {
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
              <div className="flex items-center justify-center py-12">
                <p className="text-muted-foreground">Cargando datos del paciente...</p>
              </div>
            </main>
          </div>
        </div>
      </AuthGuard>
    )
  }

  if (!patient) {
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
              <div className="flex flex-col items-center justify-center py-12">
                <p className="mb-4 text-lg font-medium">Paciente no encontrado</p>
                <Button onClick={() => router.push("/user/dashboard")}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Volver al Dashboard
                </Button>
              </div>
            </main>
          </div>
        </div>
      </AuthGuard>
    )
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
            <Button onClick={() => router.back()} variant="ghost" className="mb-6">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver
            </Button>

            <Card className="mx-auto max-w-3xl">
              <CardHeader>
                <div className="flex items-start gap-6">
                  <Avatar className="h-24 w-24">
                    <AvatarImage src={getPatientAvatar(patient) || "/placeholder.svg"} alt={patient.nombre} />
                    <AvatarFallback className="text-2xl">{getInitials(patient.nombre)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <CardTitle className="text-2xl">{patient.nombre}</CardTitle>
                    <p className="text-muted-foreground">ID: {patient.id}</p>
                    <p className="mt-2 text-lg">
                      <span className="font-medium">Edad:</span> {patient.edad} años
                    </p>
                  </div>
                </div>
              </CardHeader>

              <Separator />

              <CardContent className="space-y-6 pt-6">
                <div>
                  <h3 className="mb-2 text-lg font-semibold">Historial Médico</h3>
                  <p className="whitespace-pre-wrap rounded-md bg-muted p-4 text-sm">
                    {patient.historialMedico || "Sin información"}
                  </p>
                </div>

                <div>
                  <h3 className="mb-2 text-lg font-semibold">Observaciones Generales</h3>
                  <p className="whitespace-pre-wrap rounded-md bg-muted p-4 text-sm">
                    {patient.observacionesGenerales || "Sin observaciones"}
                  </p>
                </div>

                <Separator />

                <div className="flex gap-3">
                  <Button className="flex-1" onClick={() => router.push(`/user/patients/${patient.id}/record`)}>
                    <FileText className="mr-2 h-4 w-4" />
                    Crear Nuevo Registro
                  </Button>
                </div>
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
    </AuthGuard>
  )
}
