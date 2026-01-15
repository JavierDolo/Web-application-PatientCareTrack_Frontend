"use client"

import type React from "react"

import { use, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { AuthGuard } from "@/components/auth-guard"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { apiClient, type PatientDetail, type RecordType } from "@/lib/api-client"
import { ArrowLeft, Save } from "lucide-react"
import { toast } from "sonner"

export default function PatientRecordPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [patient, setPatient] = useState<PatientDetail | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  // Form state
  const [recordType, setRecordType] = useState<RecordType>("DESAYUNO")
  const [comentario, setComentario] = useState("")
  const [notificarIncidencia, setNotificarIncidencia] = useState(false)

  // Meal fields
  const [realizado, setRealizado] = useState(false)

  // Deposicion fields
  const [hizoDeposicion, setHizoDeposicion] = useState(false)
  const [deposicionCalidad, setDeposicionCalidad] = useState<"NORMAL" | "FECALOMA" | "BLANDA">("NORMAL")

  // Liquidos field
  const [liquidosMl, setLiquidosMl] = useState("")

  // Aseo field
  const [aseoTipo, setAseoTipo] = useState<"ASEO" | "DUCHA">("ASEO")

  useEffect(() => {
    loadPatient()
  }, [id])

  const loadPatient = async () => {
    try {
      const data = await apiClient.getMyPatient(Number(id))
      setPatient(data)
    } catch (error) {
      toast.error("Error al cargar paciente")
      console.error("Error loading patient:", error)
      router.push("/user/dashboard")
    } finally {
      setIsLoading(false)
    }
  }

  const getAvatarImage = (patientId: number) => {
    const avatarMap: Record<number, string> = {
      1: "/images/avatar2.jpg",
      2: "/images/avatar1.jpg",
      3: "/images/avatar4.jpg",
      4: "/images/avatar3.jpg",
    }
    return avatarMap[patientId] || undefined
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      const recordData: any = {
        tipo: recordType,
        comentario: comentario || undefined,
        notificarIncidencia,
      }

      if (recordType === "INCIDENCIA") {
        // For incidencia, just send the type, comment and notification flag
        recordData.notificarIncidencia = true // Always true for incidencia
      } else if (["DESAYUNO", "COMIDA", "CENA"].includes(recordType)) {
        recordData.realizado = realizado
      } else if (recordType === "DEPOSICION") {
        recordData.hizoDeposicion = hizoDeposicion
        recordData.deposicionCalidad = deposicionCalidad
      } else if (recordType === "LIQUIDOS") {
        recordData.liquidosMl = Number(liquidosMl) || 0
      } else if (recordType === "ASEO") {
        recordData.aseoTipo = aseoTipo
      }

      await apiClient.createPatientRecord(Number(id), recordData)
      toast.success("Registro guardado correctamente")
      router.push("/user/dashboard")
    } catch (error) {
      toast.error("Error al guardar registro")
      console.error("Error saving record:", error)
    } finally {
      setIsSaving(false)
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
            <div className="flex items-center justify-center py-12">
              <p className="text-muted-foreground">Cargando...</p>
            </div>
          </div>
        </div>
      </AuthGuard>
    )
  }

  if (!patient) {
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
          <main className="container mx-auto max-w-3xl p-6">
            <Button variant="ghost" onClick={() => router.push("/user/dashboard")} className="mb-6">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver a Mis Pacientes
            </Button>

            <Card className="mb-6">
              <CardHeader>
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={getAvatarImage(patient.id) || patient.imageUrl} alt={patient.nombre} />
                    <AvatarFallback>{getInitials(patient.nombre)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-2xl">{patient.nombre}</CardTitle>
                    <CardDescription>
                      ID: {patient.id} | Edad: {patient.edad} años
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Nuevo Registro Diario</CardTitle>
                <CardDescription>Completa la información del registro para este paciente</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="tipo">Tipo de Registro</Label>
                    <Select value={recordType} onValueChange={(value: RecordType) => setRecordType(value)}>
                      <SelectTrigger id="tipo">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="DESAYUNO">Desayuno</SelectItem>
                        <SelectItem value="COMIDA">Comida</SelectItem>
                        <SelectItem value="CENA">Cena</SelectItem>
                        <SelectItem value="DEPOSICION">Deposición</SelectItem>
                        <SelectItem value="LIQUIDOS">Líquidos</SelectItem>
                        <SelectItem value="ASEO">Aseo</SelectItem>
                        <SelectItem value="INCIDENCIA">Incidencia</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Separator />

                  {["DESAYUNO", "COMIDA", "CENA"].includes(recordType) && (
                    <div className="flex items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <Label htmlFor="realizado">¿Realizó la comida?</Label>
                        <p className="text-sm text-muted-foreground">
                          Indica si el paciente consumió {recordType.toLowerCase()}
                        </p>
                      </div>
                      <Switch id="realizado" checked={realizado} onCheckedChange={setRealizado} />
                    </div>
                  )}

                  {recordType === "DEPOSICION" && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <Label htmlFor="hizoDeposicion">¿Hizo deposición?</Label>
                          <p className="text-sm text-muted-foreground">Indica si el paciente tuvo deposición</p>
                        </div>
                        <Switch id="hizoDeposicion" checked={hizoDeposicion} onCheckedChange={setHizoDeposicion} />
                      </div>
                      {hizoDeposicion && (
                        <div className="space-y-2">
                          <Label htmlFor="deposicionCalidad">Calidad de la Deposición</Label>
                          <Select
                            value={deposicionCalidad}
                            onValueChange={(value: "NORMAL" | "FECALOMA" | "BLANDA") => setDeposicionCalidad(value)}
                          >
                            <SelectTrigger id="deposicionCalidad">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="NORMAL">Normal</SelectItem>
                              <SelectItem value="FECALOMA">Fecaloma</SelectItem>
                              <SelectItem value="BLANDA">Blanda</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </div>
                  )}

                  {recordType === "LIQUIDOS" && (
                    <div className="space-y-2">
                      <Label htmlFor="liquidosMl">Cantidad de Líquidos (ml)</Label>
                      <Input
                        id="liquidosMl"
                        type="number"
                        placeholder="Ej: 250"
                        value={liquidosMl}
                        onChange={(e) => setLiquidosMl(e.target.value)}
                        min="0"
                        required
                      />
                    </div>
                  )}

                  {recordType === "ASEO" && (
                    <div className="space-y-2">
                      <Label htmlFor="aseoTipo">Tipo de Aseo</Label>
                      <Select value={aseoTipo} onValueChange={(value: "ASEO" | "DUCHA") => setAseoTipo(value)}>
                        <SelectTrigger id="aseoTipo">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ASEO">Aseo</SelectItem>
                          <SelectItem value="DUCHA">Ducha</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {recordType === "INCIDENCIA" && (
                    <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
                      <p className="text-sm text-orange-800">
                        <strong>Registro de Incidencia:</strong> Se generará automáticamente una alerta para el
                        administrador con el comentario que añadas a continuación.
                      </p>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="comentario">
                      Comentarios {recordType === "INCIDENCIA" ? "(Requerido)" : "(Opcional)"}
                    </Label>
                    <Textarea
                      id="comentario"
                      placeholder={
                        recordType === "INCIDENCIA"
                          ? "Describe la incidencia en detalle..."
                          : "Añade observaciones sobre este registro..."
                      }
                      value={comentario}
                      onChange={(e) => setComentario(e.target.value)}
                      rows={4}
                      required={recordType === "INCIDENCIA"}
                    />
                  </div>

                  {recordType !== "INCIDENCIA" && (
                    <div className="flex items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <Label htmlFor="notificar">Notificar Incidencia</Label>
                        <p className="text-sm text-muted-foreground">Genera una alerta para el administrador</p>
                      </div>
                      <Switch id="notificar" checked={notificarIncidencia} onCheckedChange={setNotificarIncidencia} />
                    </div>
                  )}

                  <div className="flex gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => router.push("/user/dashboard")}
                      className="flex-1"
                    >
                      Cancelar
                    </Button>
                    <Button type="submit" disabled={isSaving} className="flex-1">
                      <Save className="mr-2 h-4 w-4" />
                      {isSaving ? "Guardando..." : "Guardar Registro"}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
    </AuthGuard>
  )
}
