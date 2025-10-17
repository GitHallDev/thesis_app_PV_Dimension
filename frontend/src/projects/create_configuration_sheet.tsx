import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useCreateConfigurationMutation } from "@/redux/configurationApi/configurationApi";
import { useMediaQuery } from "usehooks-ts";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CreateConfigurationSheetProps {
  projectId: string;
  open: boolean;
  setOpen: (open: boolean) => void;
}

export const CreateConfigurationSheet: React.FC<
  CreateConfigurationSheetProps
> = ({ projectId, open, setOpen }) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [systemVoltage, setSystemVoltage] = useState("48");
  const [type, setType] = useState<"off-grid" | "grid-tied">("off-grid");

  const [createConfiguration, { isLoading }] = useCreateConfigurationMutation();

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) {
      setName("");
      setDescription("");
      setSystemVoltage("48");
      setType("off-grid");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || name.length < 2) {
      toast.error(
        "Le nom de la configuration doit contenir au moins 2 caractères"
      );
      return;
    }

    try {
      await createConfiguration({
        project_id: projectId,
        name,
        description,
        system_voltage: parseFloat(systemVoltage),
        type,
        status: "draft",
        is_baseline: false,
        version: 1,
      }).unwrap();

      toast.success("Configuration créée avec succès");
      setOpen(false);
    } catch (error) {
      if (error) {
        const error_custom: any = error;
        toast.error(
          error_custom?.data?.message ||
            error_custom?.data?.error ||
            "Une erreur est survenue lors de la création d'une configuration"
        );
      }
    }
  };

  const isDesktop = useMediaQuery("(min-width: 768px)");

  const formContent = (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="name">Nom de la configuration *</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Entrez le nom de la configuration"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Décrivez votre configuration"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="system_voltage">Tension système (V) *</Label>
        <Select value={systemVoltage} onValueChange={setSystemVoltage}>
          <SelectTrigger>
            <SelectValue placeholder="Sélectionnez la tension système" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="12">12V</SelectItem>
            <SelectItem value="24">24V</SelectItem>
            <SelectItem value="48">48V</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="type">Type de système *</Label>
        <Select
          value={type}
          onValueChange={(value: "off-grid" | "grid-tied") => setType(value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Sélectionnez le type de système" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="off-grid">Hors réseau</SelectItem>
            <SelectItem value="grid-tied">Connecté au réseau</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex justify-end gap-4">
        <Button
          type="submit"
          disabled={isLoading}
          className="w-full md:w-auto bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-medium px-8 py-2.5 rounded-5 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed hover:cursor-pointer"
        >
          {isLoading ? "Création..." : "Créer"}
        </Button>
        <Button
          type="button"
          onClick={() => setOpen(false)}
          className="w-full md:w-auto bg-transparent border border-red-600 text-red-600 font-medium hover:text-white hover:bg-red-600 px-8 py-2.5 rounded-5 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed hover:cursor-pointer"
        >
          Annuler
        </Button>
      </div>
    </form>
  );

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nouvelle Configuration</DialogTitle>
            <DialogDescription>
              Créer une nouvelle configuration pour votre projet.
            </DialogDescription>
          </DialogHeader>
          {formContent}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={handleOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Nouvelle Configuration</DrawerTitle>
          <DrawerDescription>
            Créer une nouvelle configuration pour votre projet.
          </DrawerDescription>
        </DrawerHeader>
        <div className="px-4">{formContent}</div>
      </DrawerContent>
    </Drawer>
  );
};
