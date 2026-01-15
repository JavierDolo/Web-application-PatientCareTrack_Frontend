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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { apiClient } from "@/lib/api-client"
import { ArrowLeft, Save } from "lucide-react"
import { toast } from "sonner"

export default function EditPatientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  const [nombre, setNombre] = useState("")
  const [edad, setEdad] = useState("")
  const [historialMedico, setHistorialMedico] = useState("")
  const [observacionesGenerales, setObservacionesGenerales] = useState("")
  const [imageUrl, setImageUrl] = useState("")

  useEffect(() => {
    loadPatient()
  }, [id])

  const loadPatient = async () => {
    try {
      const data = await apiClient.getPatient(Number(id))
      setNombre(data.nombre)
      setEdad(data.edad.toString())
      setHistorialMedico(data.historialMedico)
      setObservacionesGenerales(data.observacionesGenerales)
      setImageUrl(data.imageUrl || "")
    } catch (error) {
      toast.error("Error al cargar paciente")
      console.error("Error loading patient:", error)
      router.push("/admin/patients")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      await apiClient.updatePatient(Number(id), {
        nombre,
        edad: Number(edad),
        historialMedico,
        observacionesGenerales,
        imageUrl: imageUrl || undefined,
      })
      toast.success("Paciente actualizado correctamente")
      router.push("/admin/patients")
    } catch (error) {
      toast.error("Error al actualizar paciente")
      console.error("Error updating patient:", error)
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <AuthGuard requireAdmin>
        <div className="min-h-screen bg-background">
          <Navbar />
          <div className="flex items-center justify-center py-12">
            <p className="text-muted-foreground">Cargando...</p>
          </div>
        </div>
      </AuthGuard>
    )
  }

  return (
    <AuthGuard requireAdmin>
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto max-w-3xl p-6">
          <Button variant="ghost" onClick={() => router.push("/admin/patients")} className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver a Pacientes
          </Button>

          <Card>
            <CardHeader>
              <CardTitle>Editar Paciente</CardTitle>
              <CardDescription>Modifica la información del paciente</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="nombre">Nombre Completo</Label>
                  <Input
                    id="nombre"
                    placeholder="Ej: María García López"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edad">Edad</Label>
                  <Input
                    id="edad"
                    type="number"
                    placeholder="Ej: 75"
                    value={edad}
                    onChange={(e) => setEdad(e.target.value)}
                    min="0"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="historial">Historial Médico</Label>
                  <Textarea
                    id="historial"
                    placeholder="Describe el historial médico del paciente..."
                    value={historialMedico}
                    onChange={(e) => setHistorialMedico(e.target.value)}
                    rows={4}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="observaciones">Observaciones Generales</Label>
                  <Textarea
                    id="observaciones"
                    placeholder="Añade observaciones adicionales..."
                    value={observacionesGenerales}
                    onChange={(e) => setObservacionesGenerales(e.target.value)}
                    rows={4}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="imageUrl">URL de Imagen (Opcional)</Label>
                  <Input
                    id="imageUrl"
                    type="url"
                    placeholder="https://ejemplo.com/foto.jpg"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                  />
                </div>

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push("/admin/patients")}
                    className="flex-1"
                  >
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={isSaving} className="flex-1">
                    <Save className="mr-2 h-4 w-4" />
                    {isSaving ? "Guardando..." : "Guardar Cambios"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </main>
      </div>
    </AuthGuard>
  )
}
