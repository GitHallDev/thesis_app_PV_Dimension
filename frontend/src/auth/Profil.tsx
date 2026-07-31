import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { InteractivePVChart } from "../charts/InteractivePVChart";

import Accueil from "../charts/sunPAth/sunPaths";
import { ChartLineMultiple } from "../charts/solarGraphChart";
import { useGetMeQuery, useLogoutMutation } from "../redux/userApi/authApi";
import { useNavigate } from "react-router-dom";

const Profil = () => {
  const { data: userData, isLoading } = useGetMeQuery();
  const [logout] = useLogoutMutation();
  const navigate = useNavigate();

  const user = userData ?? null;

  const handleLogout = async () => {
    try {
      await logout();
    } catch (e) {
      // ignore
    }
    navigate("/login");
  };

  return (
    <>
      <header className="flex h-16 shrink-0 items-center gap-2">
        <div className="flex items-center gap-2 px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator
            orientation="vertical"
            className="mr-2 data-[orientation=vertical]:h-4"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink href="#">Mon Profil</BreadcrumbLink>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </header>

      <main className="p-6">
        <div className="max-w-3xl mx-auto bg-card rounded-lg p-6">
          <div className="flex items-center gap-6">
            <div className="h-28 w-28 rounded-full bg-muted flex items-center justify-center text-2xl">{user ? (user.nom?.[0] ?? "U") : "U"}</div>
            <div>
              <h2 className="text-2xl font-semibold">{isLoading ? "Chargement..." : `${user?.nom ?? ""} ${user?.prenom ?? ""}`}</h2>
              <p className="text-sm text-muted-foreground">{user?.type ?? "Utilisateur"}</p>
            </div>
            <div className="ml-auto">
              <button onClick={handleLogout} className="btn btn-ghost">Déconnexion</button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-muted/30 rounded">
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="font-medium">{user?.email ?? "-"}</p>
            </div>
            <div className="p-4 bg-muted/30 rounded">
              <p className="text-sm text-muted-foreground">Entreprise</p>
              <p className="font-medium">{user?.entreprise ?? "-"}</p>
            </div>
            <div className="p-4 bg-muted/30 rounded">
              <p className="text-sm text-muted-foreground">Statut</p>
              <p className="font-medium">{user?.statut ? "Actif" : "Désactivé"}</p>
            </div>
            <div className="p-4 bg-muted/30 rounded">
              <p className="text-sm text-muted-foreground">Type</p>
              <p className="font-medium">{user?.type ?? "-"}</p>
            </div>
          </div>
        </div>
      </main>
    </>
  );
};

export default Profil;
