"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { AuthGuard } from "@/components/auth-guard"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { apiClient, type PatientDetail } from "@/lib/api-client"
import { ArrowLeft, Search, Edit, Trash2, Plus } from "lucide-react"
import { toast } from "sonner"

export default function AdminPatientsPage() {
  const router = useRouter()
  const [patients, setPatients] = useState<PatientDetail[]>([])
  const [filteredPatients, setFilteredPatients] = useState<PatientDetail[]>([])
  const [searchId, setSearchId] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [deleteId, setDeleteId] = useState<number | null>(null)

  useEffect(() => {
    loadPatients()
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
    const token = localStorage.getItem("token")
    if (!token) {
      console.log("[v0] No token found, skipping patient load")
      setIsLoading(false)
      return
    }

    try {
      const data = await apiClient.getAllPatients()
      setPatients(data)
      setFilteredPatients(data)
    } catch (error) {
      toast.error("Error al cargar pacientes")
      console.error("Error loading patients:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return

    try {
      await apiClient.deletePatient(deleteId)
      toast.success("Paciente eliminado correctamente")
      setDeleteId(null)
      loadPatients()
    } catch (error) {
      toast.error("Error al eliminar paciente")
      console.error("Error deleting patient:", error)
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

  return (
    <AuthGuard requireAdmin>
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto p-6">
          <Button variant="ghost" onClick={() => router.push("/admin/dashboard")} className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver al Panel
          </Button>

          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="mb-2 text-3xl font-bold">Gestión de Pacientes</h1>
              <p className="text-muted-foreground">Administra todos los pacientes del sistema</p>
            </div>
            <Button onClick={() => router.push("/admin/patients/new")}>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Paciente
            </Button>
          </div>

          <div className="mb-6 flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar por ID..."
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
                {searchId ? "Intenta con un ID diferente" : "Comienza añadiendo un nuevo paciente"}
              </p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Paciente</TableHead>
                    <TableHead>ID</TableHead>
                    <TableHead>Edad</TableHead>
                    <TableHead>Historial Médico</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPatients.map((patient) => (
                    <TableRow key={patient.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={getPatientAvatar(patient) || "/placeholder.svg"} alt={patient.nombre} />
                            <AvatarFallback>{getInitials(patient.nombre)}</AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{patient.nombre}</span>
                        </div>
                      </TableCell>
                      <TableCell>{patient.id}</TableCell>
                      <TableCell>{patient.edad} años</TableCell>
                      <TableCell>
                        <div className="max-w-xs truncate">{patient.historialMedico}</div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => router.push(`/admin/patients/${patient.id}/edit`)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => setDeleteId(patient.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </main>
      </div>

      <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. El paciente será eliminado permanentemente del sistema.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Eliminar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AuthGuard>
  )
}
