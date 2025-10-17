import {
  Dialog,
  DialogDescription,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Plus, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Shema, type TableData } from "./columns";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { BorderTrail } from "@/components/motion-primitives/border-trail";
import { animate } from "animejs";
import { useCreateBatterieComponentMutation } from "@/redux/componentsManageApi/batterieComponent/batterieComponentApi";
import { toast } from "sonner";
import { useMediaQuery } from "usehooks-ts";
import { GlowEffect } from "@/components/motion-primitives/glow-effect";

export const BatterieForm = ({
  isDesktop,
  open,
  setOpen,
}: {
  isDesktop: boolean;
  open: boolean;
  setOpen: any;
}) => {
  const [createBatterieComponent, { isLoading }] =
    useCreateBatterieComponentMutation();

  const [showAdvanced, setShowAdvanced] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    control,
    formState: { errors },
  } = useForm<TableData>({
    resolver: zodResolver(Shema),
  });

  const onSubmit = async (data: TableData) => {
    toast.promise(createBatterieComponent(data).unwrap(), {
      loading: "Création en cours...",
      error: (error: any) => {
        const error_custom: any = error;
        return (
          error_custom?.data?.message ||
          "Erreur lors de la création de la batterie"
        );
      },
      success: () => {
        setOpen(false);
        return "Batterie créée avec succès";
      },
    });
  };

  useEffect(() => {
    reset({ id: null });
  }, [open]);

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-6 p-6 overflow-y-auto"
    >
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-zinc-900 dark:text-white mb-4">
          Informations principales
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="fabricant">Fabricant</Label>
            <Input
              id="fabricant"
              placeholder="Ex: BYD, LG Chem..."
              className="h-10"
              {...register("fabricant")}
            />
            {errors.fabricant && (
              <p className="text-xs text-red-600 dark:text-red-400">
                {errors.fabricant.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="model">Modèle</Label>
            <Input
              id="model"
              placeholder="Ex: B-Box Pro 13.8"
              className="h-10"
              {...register("model")}
            />
            {errors.model && (
              <p className="text-xs text-red-600 dark:text-red-400">
                {errors.model.message}
              </p>
            )}
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="technologie">Technologie</Label>
          <Input
            id="technologie"
            placeholder="Lithium-ion, Plomb-acide..."
            className="h-10"
            {...register("technologie")}
          />
          {errors.technologie && (
            <p className="text-xs text-red-600 dark:text-red-400">
              {errors.technologie.message}
            </p>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="capacity">Capacité (Ah)</Label>
            <Input
              id="capacity"
              type="number"
              placeholder="100"
              className="h-10"
              {...register("capacity", {
                setValueAs: (v) => (v === "" ? undefined : Number(v)),
              })}
            />
            {errors.capacity && (
              <p className="text-xs text-red-600 dark:text-red-400">
                {errors.capacity.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="tension">Tension (V)</Label>
            <Input
              id="tension"
              type="number"
              placeholder="48"
              className="h-10"
              {...register("tension", {
                setValueAs: (v) => (v === "" ? undefined : Number(v)),
              })}
            />
            {errors.tension && (
              <p className="text-xs text-red-600 dark:text-red-400">
                {errors.tension.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="dod">DOD (%)</Label>
            <Input
              id="dod"
              type="number"
              placeholder="80"
              className="h-10"
              {...register("dod", {
                setValueAs: (v) => (v === "" ? undefined : Number(v)),
              })}
            />
            {errors.dod && (
              <p className="text-xs text-red-600 dark:text-red-400">
                {errors.dod.message}
              </p>
            )}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="energie">Énergie (Wh)</Label>
            <Input
              id="energie"
              type="number"
              placeholder="5000"
              className="h-10"
              {...register("energie", {
                setValueAs: (v) => (v === "" ? undefined : Number(v)),
              })}
            />
            {errors.energie && (
              <p className="text-xs text-red-600 dark:text-red-400">
                {errors.energie.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="rendement">Rendement (%)</Label>
            <Input
              id="rendement"
              type="number"
              placeholder="95"
              className="h-10"
              {...register("rendement", {
                setValueAs: (v) => (v === "" ? undefined : Number(v)),
              })}
            />
            {errors.rendement && (
              <p className="text-xs text-red-600 dark:text-red-400">
                {errors.rendement.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="life_duration">Durée de vie</Label>
            <Input
              id="life_duration"
              placeholder="10 ans"
              className="h-10"
              {...register("life_duration")}
            />
            {errors.life_duration && (
              <p className="text-xs text-red-600 dark:text-red-400">
                {errors.life_duration.message}
              </p>
            )}
          </div>
        </div>
      </div>
      <div className="flex items-center space-x-3 py-4 border-t border-zinc-100 dark:border-zinc-800">
        <Checkbox
          id="showAdvanced"
          checked={showAdvanced}
          onCheckedChange={(checked) => setShowAdvanced(!!checked)}
          className="h-4 w-4"
        />
        <Label
          htmlFor="showAdvanced"
          className="text-sm font-medium cursor-pointer flex items-center gap-2 text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
        >
          Paramètres avancés
          <ChevronDown
            className={`w-4 h-4 transition-transform ${
              showAdvanced ? "rotate-180" : ""
            }`}
          />
        </Label>
      </div>
      {showAdvanced && (
        <div className="space-y-6 animate-in slide-in-from-top-2 duration-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="poids">Poids (kg)</Label>
              <Input
                id="poids"
                type="number"
                placeholder="30"
                className="h-10"
                {...register("poids", {
                  setValueAs: (v) => (v === "" ? undefined : Number(v)),
                })}
              />
              {errors.poids && (
                <p className="text-xs text-red-600 dark:text-red-400">
                  {errors.poids.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="longueur">Longueur (mm)</Label>
              <Input
                id="longueur"
                type="number"
                placeholder="500"
                className="h-10"
                {...register("longueur", {
                  setValueAs: (v) => (v === "" ? undefined : Number(v)),
                })}
              />
              {errors.longueur && (
                <p className="text-xs text-red-600 dark:text-red-400">
                  {errors.longueur.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="largeur">Largeur (mm)</Label>
              <Input
                id="largeur"
                type="number"
                placeholder="200"
                className="h-10"
                {...register("largeur", {
                  setValueAs: (v) => (v === "" ? undefined : Number(v)),
                })}
              />
              {errors.largeur && (
                <p className="text-xs text-red-600 dark:text-red-400">
                  {errors.largeur.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="hauteur">Hauteur (mm)</Label>
              <Input
                id="hauteur"
                type="number"
                placeholder="300"
                className="h-10"
                {...register("hauteur", {
                  setValueAs: (v) => (v === "" ? undefined : Number(v)),
                })}
              />
              {errors.hauteur && (
                <p className="text-xs text-red-600 dark:text-red-400">
                  {errors.hauteur.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="prix">Prix (€)</Label>
              <Input
                id="prix"
                type="number"
                placeholder="500"
                className="h-10"
                {...register("prix", {
                  setValueAs: (v) => (v === "" ? undefined : Number(v)),
                })}
              />
              {errors.prix && (
                <p className="text-xs text-red-600 dark:text-red-400">
                  {errors.prix.message}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
      <div className="flex justify-end pt-6 gap-4 border-t border-zinc-100 dark:border-zinc-800">
        {isDesktop && (
          <Button
            type="button"
            onClick={() => {
              setOpen(false);
              reset();
            }}
            className="w-full md:w-auto bg-transparent border border-red-600 text-red-600 font-medium  hover:text-white hover:bg-red-600 px-8 py-2.5 rounded-5 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Annuler
          </Button>
        )}
        <Button
          type="submit"
          disabled={isLoading}
          className="w-full md:w-auto bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-medium px-8 py-2.5 rounded-5 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? "Ajout en cours..." : "Ajouter la batterie"}
        </Button>
      </div>
    </form>
  );
};

export default function AddBatterieModal() {
  const contentRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const isDesktop = useMediaQuery("(min-width: 768px)");

  const animateIn = () => {
    if (!contentRef.current) return;
    animate(contentRef.current, {
      scale: [0.9, 1],
      translateY: ["100%", "0%"],
      filter: ["blur(10px)", "blur(0px)"],
      opacity: [0, 1],
      duration: 400,
      easing: "spring(1, 80, 10, 0)",
    });
  };

  const animateOut = (onFinish: () => void) => {
    if (!contentRef.current) return;
    animate(contentRef.current, {
      scale: [1, 0.9],
      translateY: ["0%", "100%"],
      filter: ["blur(0px)", "blur(10px)"],
      opacity: [1, 0],
      duration: 300,
      easing: "easeInQuad",
    });
    onFinish();
  };

  if (isDesktop) {
    return (
      <Dialog
        open={open}
        onOpenChange={(newOpen) => {
          setOpen(newOpen);
          if (newOpen) {
            animateIn();
          } else {
            animateOut(() => setOpen(false));
          }
        }}
      >
        <DialogTrigger>
          <div className="relative w-fit mx-auto">
            <GlowEffect
              colors={["#FF5733", "#33FF57", "#3357FF", "#F1C40F"]}
              mode="colorShift"
              blur="soft"
              duration={3}
              scale={0.9}
            />
            <Button
              size="lg"
              className="relative inline-flex items-center gap-1 rounded-md bg-zinc-950 px-2.5 py-1.5 text-sm text-zinc-50 outline outline-1 outline-[#fff2f21f] hover:cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Ajouter Batterie{" "}
            </Button>
          </div>
        </DialogTrigger>
        <DialogContent
          ref={contentRef}
          className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white border-0 shadow-2xl dark:bg-zinc-900 p-4"
        >
          <DialogHeader className="space-y-3 p-3 pb-4 border-b border-zinc-100 dark:border-zinc-800 text-center">
            <DialogTitle className="text-xl font-semibold text-zinc-900 dark:text-white">
              Ajouter une nouvelle batterie
            </DialogTitle>
            <DialogDescription className="text-sm text-zinc-600 dark:text-zinc-400">
              Renseignez les caractéristiques de votre batterie
            </DialogDescription>
          </DialogHeader>
          <BatterieForm isDesktop={isDesktop} open={open} setOpen={setOpen} />
        </DialogContent>
      </Dialog>
    );
  }
  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <div className="relative w-fit mx-auto">
          <GlowEffect
            colors={["#FF5733", "#33FF57", "#3357FF", "#F1C40F"]}
            mode="colorShift"
            blur="soft"
            duration={3}
            scale={0.9}
          />
          <Button
            // variant={"secondary"}
            size="lg"
              className="relative inline-flex items-center gap-1 rounded-md bg-zinc-950 px-2.5 py-1.5 text-sm text-zinc-50 outline outline-1 outline-[#fff2f21f] hover:cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Ajouter Batterie{" "}
          </Button>
        </div>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader className="text-left">
          <DrawerTitle>Ajouter une nouvelle batterie</DrawerTitle>
          <DrawerDescription>
            Renseignez les caractéristiques de votre batterie
          </DrawerDescription>
        </DrawerHeader>
        <BatterieForm isDesktop={isDesktop} open={open} setOpen={setOpen} />
        <DrawerFooter className="pt-2">
          <DrawerClose asChild>
            <Button className="border border-destructive text-destructive bg-transparent hover:bg-red-500 hover:text-white">
              Annuler
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
