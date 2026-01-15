"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { AuthGuard } from "@/components/auth-guard"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { AvatarSelector } from "@/components/avatar-selector"
import { apiClient, type UserSummary } from "@/lib/api-client"
import { ArrowLeft, Save, ImageIcon } from "lucide-react"
import { toast } from "sonner"

export default function NewPatientPage() {
  const router = useRouter()
  const [isSaving, setIsSaving] = useState(false)
  const [users, setUsers] = useState<UserSummary[]>([])
  const [avatarSelectorOpen, setAvatarSelectorOpen] = useState(false)

  const [nombre, setNombre] = useState("")
  const [edad, setEdad] = useState("")
  const [historialMedico, setHistorialMedico] = useState("")
  const [observacionesGenerales, setObservacionesGenerales] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [assignedUserId, setAssignedUserId] = useState("")

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      const data = await apiClient.getAllUsers()
      setUsers(data.filter((u) => u.role === "USER"))
    } catch (error) {
      console.error("Error loading users:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      await apiClient.createPatient({
        nombre,
        edad: Number(edad),
        historialMedico,
        observacionesGenerales,
        imageUrl: imageUrl || undefined,
        assignedUserId: assignedUserId ? Number(assignedUserId) : undefined,
      })
      toast.success("Paciente creado correctamente")
      router.push("/admin/patients")
    } catch (error) {
      toast.error("Error al crear paciente")
      console.error("Error creating patient:", error)
    } finally {
      setIsSaving(false)
    }
  }

  const getInitials = (name: string) => {
    if (!name) return "?"
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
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
              <CardTitle>Nuevo Paciente</CardTitle>
              <CardDescription>Completa la información del nuevo paciente</CardDescription>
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
                  <Label>Imagen del Paciente</Label>
                  <div className="flex items-center gap-4">
                    <Avatar className="h-20 w-20">
                      <AvatarImage src={imageUrl || undefined} alt="Preview" />
                      <AvatarFallback className="text-lg">{getInitials(nombre)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setAvatarSelectorOpen(true)}
                        className="w-full"
                      >
                        <ImageIcon className="mr-2 h-4 w-4" />
                        {imageUrl ? "Cambiar Imagen" : "Seleccionar Imagen"}
                      </Button>
                      {imageUrl && <p className="mt-2 text-xs text-muted-foreground truncate">{imageUrl}</p>}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="assignedUser">Asignar a Auxiliar (Opcional)</Label>
                  <Select value={assignedUserId} onValueChange={setAssignedUserId}>
                    <SelectTrigger id="assignedUser">
                      <SelectValue placeholder="Selecciona un auxiliar" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Sin asignar</SelectItem>
                      {users.map((user) => (
                        <SelectItem key={user.id} value={user.id.toString()}>
                          {user.username}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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
                    {isSaving ? "Guardando..." : "Crear Paciente"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <AvatarSelector
            open={avatarSelectorOpen}
            onOpenChange={setAvatarSelectorOpen}
            onSelect={setImageUrl}
            currentSelection={imageUrl}
          />
        </main>
      </div>
    </AuthGuard>
  )
}
