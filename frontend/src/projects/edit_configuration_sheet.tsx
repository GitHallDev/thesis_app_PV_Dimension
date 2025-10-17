import React, { useEffect, useState } from "react";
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
import { useUpdateConfigurationMutation } from "@/redux/configurationApi/configurationApi";
import { type Configuration } from "@/redux/configurationApi/configurationApi";
import { useMediaQuery } from "usehooks-ts";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ConfigurationFormProps {
  configuration: Configuration;
  onSubmit: (
    name: string,
    description: string,
    systemVoltage: string,
    type: "off-grid" | "grid-tied"
  ) => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
  isDesktop?: boolean;
}

const ConfigurationForm: React.FC<ConfigurationFormProps> = ({
  configuration,
  onSubmit,
  onCancel,
  isLoading,
  isDesktop = true,
}) => {
  const [name, setName] = useState(configuration.name);
  const [description, setDescription] = useState(
    configuration.description || ""
  );
  const [systemVoltage, setSystemVoltage] = useState(
    configuration.system_voltage.toString()
  );
  const [type, setType] = useState<"off-grid" | "grid-tied">(
    configuration.type || "off-grid"
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(name, description, systemVoltage, type);
  };

  const formContent = (
    <>
      <div className="space-y-2">
        <Label htmlFor="name">
          Nom de la configuration <span className="text-destructive">*</span>
        </Label>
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
        <Label htmlFor="system_voltage">
          Tension système (V) <span className="text-destructive">*</span>
        </Label>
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
        <Label htmlFor="type">
          Type de système <span className="text-destructive">*</span>
        </Label>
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
    </>
  );

  if (isDesktop) {
    return (
      <form onSubmit={handleSubmit} className="space-y-6">
        {formContent}
        <div className="flex justify-end gap-4">
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full md:w-auto bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-medium px-8 py-2.5 rounded-5 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed hover:cursor-pointer"
          >
            {isLoading ? "Modification..." : "Modifier"}
          </Button>
          <Button
            type="button"
            onClick={onCancel}
            className="w-full md:w-auto bg-transparent border border-red-600 text-red-600 font-medium hover:text-white hover:bg-red-600 px-8 py-2.5 rounded-5 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed hover:cursor-pointer"
          >
            Annuler
          </Button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 px-4">
      {formContent}
      <DrawerFooter>
        <DrawerClose asChild>
          <Button
            type="button"
            className="w-full md:w-auto bg-transparent border border-red-600 text-red-600 font-medium hover:text-white hover:bg-red-600 px-8 py-2.5 rounded-5 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Annuler
          </Button>
        </DrawerClose>
        <Button
          type="submit"
          disabled={isLoading}
          className="w-full md:w-auto bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-medium px-8 py-2.5 rounded-5 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? "Modification..." : "Modifier"}
        </Button>
      </DrawerFooter>
    </form>
  );
};

interface EditConfigurationSheetProps {
  configuration: Configuration | null;
  open: boolean;
  setOpen: (open: boolean) => void;
}

export const EditConfigurationSheet: React.FC<EditConfigurationSheetProps> = ({
  configuration,
  open,
  setOpen,
}) => {
  const isDesktop = useMediaQuery("(min-width: 768px)");

  const [updateConfiguration, { isLoading }] = useUpdateConfigurationMutation();

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
  };

  const handleSubmit = async (
    name: string,
    description: string,
    systemVoltage: string,
    type: "off-grid" | "grid-tied"
  ) => {
    if (!configuration) {
      toast.error("Configuration non trouvée");
      return;
    }

    if (!name || name.length < 2) {
      toast.error(
        "Le nom de la configuration doit contenir au moins 2 caractères"
      );
      return;
    }

    try {
      await updateConfiguration({
        id: configuration.id || "",
        name,
        description,
        system_voltage: parseFloat(systemVoltage),
        type,
      }).unwrap();

      toast.success("Configuration modifiée avec succès");
      setOpen(false);
    } catch (error) {
      if (error) {
        const error_custom: any = error;
        toast.error(
          error_custom?.data?.message ||
            error_custom?.data?.error ||
            "Une erreur est survenue lors de la modification d'une configuration"
        );
      }
    }
  };

  if (!configuration) return null;

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier la Configuration</DialogTitle>
            <DialogDescription>
              Modifier les détails de votre configuration.
            </DialogDescription>
          </DialogHeader>
          <ConfigurationForm
            configuration={configuration}
            onSubmit={handleSubmit}
            onCancel={() => setOpen(false)}
            isLoading={isLoading}
            isDesktop={true}
          />
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={handleOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Modifier la Configuration</DrawerTitle>
          <DrawerDescription>
            Modifier les détails de votre configuration.
          </DrawerDescription>
        </DrawerHeader>
        <ConfigurationForm
          configuration={configuration}
          onSubmit={handleSubmit}
          onCancel={() => setOpen(false)}
          isLoading={isLoading}
          isDesktop={false}
        />
      </DrawerContent>
    </Drawer>
  );
};
