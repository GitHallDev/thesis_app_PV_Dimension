import {
  Dialog,
  DialogDescription,
  DialogContent,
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
import { toast } from "sonner";
import { useRef, useState } from "react";
import { useMediaQuery } from "usehooks-ts";
import { animate } from "animejs";
import { Button } from "@/components/ui/button";
import { useChangeUserStatusMutation } from "@/redux/userApi/userApi";

export default function ChangeUserStatusModal({
  open,
  setOpen,
  userId,
  currentStatus,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  userId: string;
  currentStatus: boolean;
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  const isDesktop = useMediaQuery("(min-width: 768px)");

  // Animation d'ouverture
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

  // Animation de fermeture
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

  //   1. Delete the mutation

  const [changeUserStatus, { isLoading }] = useChangeUserStatusMutation();

  // Changement de statut
  const handleToggleStatus = async () => {
    toast.promise(changeUserStatus(userId).unwrap(), {
      loading: "Mise à jour en cours...",
      error: (error: any) => {
        console.error("Error updating status:", error);
        return (
          error?.data?.message ||
          error?.data?.error ||
          "Erreur lors du changement de statut"
        );
      },
      success: () => {
        setOpen(false);
        return `Statut mis à jour avec succès`;
      },
    });
  };

  const nextStatus = currentStatus ? "inactif" : "actif";
  const statusColor = currentStatus ? "text-green-600" : "text-red-600";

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
        <DialogContent
          ref={contentRef}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md bg-white border-0 shadow-2xl dark:bg-zinc-900 p-4"
        >
          <DialogHeader className="space-y-3 p-3 pb-4 border-b border-zinc-100 dark:border-zinc-800 text-center">
            <DialogTitle className="text-xl font-semibold text-zinc-800 dark:text-zinc-100">
              Changer le statut
            </DialogTitle>
            <DialogDescription className="text-sm text-zinc-600 dark:text-zinc-400 text-center">
              Le statut actuel est{" "}
              <span className={`font-semibold ${statusColor}`}>
                {currentStatus ? "actif" : "inactif"}
              </span>
              . <br /> Souhaitez-vous le passer à{" "}
              <span className="font-semibold" >{nextStatus}</span> ?
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center gap-3 mt-4">
            {isLoading ? (
              <Button disabled className="bg-green-600 text-white">
                Mise à jour...
              </Button>
            ) : (
              <Button
                onClick={handleToggleStatus}
                className="bg-green-600 border border-green-600 hover:bg-transparent hover:text-green-600 hover:cursor-pointer text-white"
              >
                Confirmer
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

  // Version mobile Drawer
  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerContent>
        <DrawerHeader className="text-left">
          <DrawerTitle className="text-zinc-800 dark:text-zinc-100">
            Changer le statut
          </DrawerTitle>
          <DrawerDescription>
            Le statut actuel est{" "}
            <span className={`font-semibold ${statusColor}`}>
              {currentStatus ? "actif" : "inactif"}
            </span>
            . Souhaitez-vous le passer à{" "}
            <span className="font-semibold">{nextStatus}</span> ?
          </DrawerDescription>
        </DrawerHeader>
        <DrawerFooter className="flex gap-3 pt-2">
          {isLoading ? (
            <Button disabled className="bg-blue-600 text-white">
              Mise à jour...
            </Button>
          ) : (
            <Button
              onClick={handleToggleStatus}
              className="bg-green-600 hover:bg-green-700 text-white flex-1"
            >
              Confirmer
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
