import { useParams } from "react-router";
import { DimensionResults } from "./DimensionResults";
import SolarSystemSpinner from "@/core/common/loader";

const DimensionResultPage = () => {
  // récupérer l' id_project et id_config dans lurl
  const { id_project, id_config } = useParams(); // On récupère l'id de l'URL
  // Wait until both ids are available before rendering
  if (!id_project || !id_config) return <SolarSystemSpinner />;
  return <DimensionResults configId={id_config} projectId={id_project} />;
};

export default DimensionResultPage;
