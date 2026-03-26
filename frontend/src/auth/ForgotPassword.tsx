
import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { api_path } from "@/environement";
import { useRecoverAccountMutation } from "@/redux/userApi/authApi";
import { Link, } from "react-router";
import { all_routes } from "@/routers/all_routes";
import SolarPanel from "../assets/image.svg";

function ForgotPassword() {
  const routes = all_routes;

  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState<string>("");

    const [recoverAccount, { isLoading, error }] =
    useRecoverAccountMutation();

  const validateEmail = (value: string) => /\S+@\S+\.\S+/.test(value);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmail(email)) {
      setStatus("error");
      setMessage("Veuillez saisir un email valide.");
      return;
    }
    // setStatus("loading");
    setMessage("");
    try {
      const res = await recoverAccount({email}).unwrap()
      // await fetch(`${api_path}/api/auth/forgot-password`, {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify({ email }),
      //   credentials: "include",
      // });
      // if (!res.ok) {
      //   const err = await res.json().catch(() => ({}));
      //   throw new Error(err?.message || "Une erreur est survenue.");
      // }
      console.log("Response: ",res)
      setStatus("success");
      setMessage("Si un compte existe, un lien a été envoyé à votre adresse email.");
      
    } catch (err: any) {
      console.log("Error: ",err)
      setStatus("error");
      setMessage(err?.data?.message || "Impossible d’envoyer la demande de réinitialisation.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <img src={SolarPanel} alt="Solar Panel" className="h-16 mx-auto mb-2" />
          <h1 className="text-xl font-semibold">Solar Dimension</h1>
          <CardTitle>Mot de passe oublié</CardTitle>
          <CardDescription>
            Entrez votre adresse email pour recevoir un lien de réinitialisation.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="vous@exemple.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={status === "error" && !validateEmail(email)}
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
                {isLoading ? "Envoi en cours…" : "Envoyer le lien"}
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
}

export default ForgotPassword;