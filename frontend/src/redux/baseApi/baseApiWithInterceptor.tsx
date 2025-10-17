import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { api_path } from "../../environement";
import { setHeaders } from "./baseApiPath";

// Création du baseQuery classique
const rawBaseQuery = fetchBaseQuery({
  baseUrl: api_path,
  mode: "cors",
  credentials: "include",
  prepareHeaders: setHeaders,
});

// Wrapper pour intercepter les erreurs
const baseQueryWithInterceptor = async (
  args: any,
  api: any,
  extraOptions: any
) => {
  const result = await rawBaseQuery(args, api, extraOptions);

  // Interception des erreurs 401
  if (result?.error?.status === 401) {
    const message =
      (result?.error?.data as any)?.message ||
      (result?.error as any)?.data?.error ||
      "Erreur d'authentification";

    if (
      message === "Token expiré" ||
      message === "Token invalide" ||
      message === "Token manquant (cookie)"
    ) {
      // Nettoyage éventuel du store (si tu veux logout l’utilisateur)
      api.dispatch({ type: "auth/logout" });

      // Redirection vers /login
      window.history.pushState({}, "", "/login");
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
  }

  return result;
};

export default baseQueryWithInterceptor;
