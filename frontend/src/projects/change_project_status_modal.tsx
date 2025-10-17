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
import { toast } from "sonner";
import { useRef } from "react";
import { useMediaQuery } from "usehooks-ts";
import { animate } from "animejs";
import { useDeleteBatterieComponentMutation } from "@/redux/componentsManageApi/batterieComponent/batterieComponentApi";
import { Button } from "@/components/ui/button";
import { useUpdateProjectStatusMutation } from "@/redux/projectApi/projectApi";

export default function ChangeProjectStatusModal({
  open,
  setOpen,
  projectId,
  disabled,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  projectId: string;
  disabled: boolean;
}) {
  const contentRef = useRef<HTMLDivElement>(null);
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

  const [updateProjectStatus, { isLoading }] = useUpdateProjectStatusMutation();

  const onChangeStatus = async () => {
    toast.promise(
      updateProjectStatus({ id: projectId, status: "Terminé" }).unwrap(),
      {
        loading: "Changement de statut en cours...",
        error: (error: any) => {
          const error_custom: any = error;
          return (
            error_custom?.data?.message ||
            "Erreur lors de la modification de statut du projet"
          );
        },
        success: () => {
          setOpen(false);
          return "Statut du projet modifié avec succès";
        },
      }
    );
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
        <DialogTrigger asChild>
          <Button
            variant="destructive"
            size="sm"
            className="ml-auto cursor-pointer"
            disabled={disabled}
          >
            Terminer le projet
          </Button>
        </DialogTrigger>
        <DialogContent
          ref={contentRef}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md bg-white border-0 shadow-2xl dark:bg-zinc-900 p-4"
        >
          <DialogHeader className="space-y-3 p-3 pb-4 border-b border-zinc-100 dark:border-zinc-800 text-center">
            <DialogTitle className="text-xl font-semibold text-red-600 dark:text-red-400">
              Terminer le projet
            </DialogTitle>
            <DialogDescription className="text-sm text-center text-zinc-600 dark:text-zinc-400 ">
              Êtes-vous sûr de vouloir terminer ce projet ? <br /> Cette action
              est{" "}
              <span className="font-semibold text-red-600">irréversible</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center gap-3 mt-4">
            {isLoading ? (
              <Button
                disabled
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                Changer le statut...
              </Button>
            ) : (
              <Button
                onClick={onChangeStatus}
                className="bg-red-600 border border-red-600 hover:bg-transparent hover:text-red-600 hover:cursor-pointer text-white"
              >
                Terminer le projet
              </Button>
            )}
            <Button
              variant="outline"
              size="lg"
              onClick={() => setOpen(false)}
              className="border border-gray-300 hover:cursor-pointer"
            >
              Annuler
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <Button
          variant="destructive"
          size="sm"
          className="ml-auto cursor-pointer"
          disabled={disabled}
        >
          Terminer le projet
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader className="text-left">
          <DrawerTitle className="text-red-600">Terminer le projet</DrawerTitle>
          <DrawerDescription className="text-sm text-zinc-600 align-center dark:text-zinc-400">
            Êtes-vous sûr de vouloir terminer ce projet ? <br /> Cette action
            est <span className="font-semibold text-red-600">irréversible</span>
            .
          </DrawerDescription>
        </DrawerHeader>
        <DrawerFooter className="flex gap-3 pt-2">
          {isLoading ? (
            <Button disabled className="bg-red-600 hover:bg-red-700 text-white">
              Changer le statut...
            </Button>
          ) : (
            <Button
              onClick={onChangeStatus}
              className="bg-red-600 hover:bg-red-700 text-white flex-1"
            >
              Terminer le projet
            </Button>
          )}
          <DrawerClose asChild>
            <Button className="border border-gray-300 bg-transparent flex-1">
              Annuler
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
