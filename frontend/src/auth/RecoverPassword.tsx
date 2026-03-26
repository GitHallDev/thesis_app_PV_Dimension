import { Link, useSearchParams } from "react-router-dom";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import SolarPanel from "../assets/image.svg";
import { useResetPasswordMutation } from "@/redux/userApi/authApi";
import { all_routes } from "@/routers/all_routes";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const RecoverPassword = () => {
    const routes= all_routes;
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState<string>("");

  const [resetPassword, { isLoading }] = useResetPasswordMutation();

  const validatePassword = (value: string) => value.length >= 8;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validatePassword(password)) {
      setStatus("error");
      setMessage("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (password !== confirmPassword) {
      setStatus("error");
      setMessage("Les mots de passe ne correspondent pas.");
      return;
    }
    setMessage("");
    try {
      await resetPassword({ token, newPassword:password }).unwrap();
      setStatus("success");
      setMessage("Votre mot de passe a été réinitialisé avec succès.");
    } catch (err: any) {
      setStatus("error");
      setMessage(err?.data?.message || "Impossible de réinitialiser le mot de passe.");
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <img src={SolarPanel} alt="Solar Panel" className="h-16 mx-auto mb-2" />
            <h1 className="text-xl font-semibold">Solar Dimension</h1>
            <CardTitle>Token manquant</CardTitle>
            <CardDescription>
              Le lien de réinitialisation est invalide ou expiré.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              to={routes.login}
              className="w-full inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 cursor-pointer"
            >
              Retour à la connexion
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <img src={SolarPanel} alt="Solar Panel" className="h-16 mx-auto mb-2" />
          <h1 className="text-xl font-semibold">Solar Dimension</h1>
          <CardTitle>Nouveau mot de passe</CardTitle>
          <CardDescription>
            Entrez votre nouveau mot de passe ci-dessous.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid gap-2">
              <label htmlFor="password">Nouveau mot de passe</label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <label htmlFor="confirmPassword">Confirmer le mot de passe</label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
            {status === "error" && message && (
              <p className="text-destructive text-sm">{message}</p>
            )}
            {status === "success" && message && (
              <p className="text-green-600 text-sm">{message}</p>
            )}
            <CardFooter className="px-0 flex flex-col gap-2">
              <Button type="submit" disabled={isLoading} className="w-full hover:cursor-pointer hover:opacity-70">
                {isLoading ? "Réinitialisation…" : "Réinitialiser le mot de passe"}
              </Button>
              <Link
                to={routes.login}
                className="w-full inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 cursor-pointer"
              >
                Retour à la connexion
              </Link>
            </CardFooter>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default RecoverPassword;