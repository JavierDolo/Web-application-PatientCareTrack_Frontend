"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Check } from "lucide-react"

interface AvatarSelectorProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (imageUrl: string) => void
  currentSelection?: string
}

const AVAILABLE_AVATARS = [
  "/images/avatar1.png",
  "/images/avatar2.png",
  "/images/avatar3.png",
  "/images/avatar4.png",
  "/images/avatar5.png",
  "/images/avatar6.png",
  "/images/avatar7.png",
  "/images/avatar8.png",
  "/images/avatar9.png",
  "/images/avatar10.png",
  "/images/avatar11.png",
  "/images/avatar12.png",
  "/images/avatar13.png",
  "/images/avatar14.png",
]

export function AvatarSelector({ open, onOpenChange, onSelect, currentSelection }: AvatarSelectorProps) {
  const [selected, setSelected] = useState<string>(currentSelection || "")

  const handleConfirm = () => {
    if (selected) {
      onSelect(selected)
      onOpenChange(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader>
        <DialogTitle>Seleccionar Avatar del Paciente</DialogTitle>
        <DialogDescription>Elige una imagen para el perfil del paciente</DialogDescription>
      </DialogHeader>

      <DialogContent className="max-w-2xl">
        <ScrollArea className="h-[400px] w-full rounded-md border p-4">
          <div className="grid grid-cols-3 gap-4">
            {AVAILABLE_AVATARS.map((avatar) => (
              <div
                key={avatar}
                className={`relative cursor-pointer overflow-hidden rounded-lg border-2 transition-all hover:scale-105 ${
                  selected === avatar ? "border-primary ring-2 ring-primary" : "border-border"
                }`}
                onClick={() => setSelected(avatar)}
              >
                <img src={avatar || "/placeholder.svg"} alt="Avatar" className="aspect-square w-full object-cover" />
                {selected === avatar && (
                  <div className="absolute inset-0 flex items-center justify-center bg-primary/20">
                    <div className="rounded-full bg-primary p-2">
                      <Check className="h-6 w-6 text-white" />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </ScrollArea>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleConfirm} disabled={!selected}>
            Confirmar Selección
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
