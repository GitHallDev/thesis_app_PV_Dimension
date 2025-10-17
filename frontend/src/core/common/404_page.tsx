import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowLeft } from "lucide-react";
export default function NotFoundAnimated() {
  const navigate = useNavigate();

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen overflow-hidden bg-gradient-to-b from-sky-100 to-yellow-200 text-center p-6">
      {/* Soleil animé */}
      <motion.div
        initial={{ y: 200, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 2, ease: "easeOut" }}
        className="absolute top-20 w-40 h-40 rounded-full bg-yellow-400 shadow-[0_0_80px_20px_rgba(255,215,0,0.6)]"
      />

      {/* Chiffre 4 gauche */}
      <motion.div
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: -160, opacity: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
        className="absolute top-20 text-9xl font-extrabold text-yellow-500"
      >
        4
      </motion.div>

      {/* Chiffre 4 droite */}
      <motion.div
        initial={{ x: 100, opacity: 0 }}
        animate={{ x: 160, opacity: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
        className="absolute top-20 text-9xl font-extrabold text-yellow-500"
      >
        4
      </motion.div>

      {/* Rayons lumineux */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: [0.2, 0.8, 0.2] }}
        transition={{ duration: 4, repeat: Infinity }}
        className="absolute top-20 w-60 h-60 rounded-full bg-yellow-300 blur-3xl opacity-40"
      />

      {/* Titre principal */}
      <motion.h1
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        className="text-6xl font-bold text-yellow-600 mb-4 drop-shadow-md"
      >
        Soleil caché !
      </motion.h1>

      {/* Texte descriptif */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.5, duration: 1 }}
        className="text-gray-700 text-lg max-w-xl mb-8"
      >
        Cette page semble être passée dans l’ombre <br />
        Revenez à la lumière en cliquant ci-dessous.
      </motion.p>

      {/* Bouton retour */}
      <motion.button
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 3, duration: 0.5 }}
        onClick={() => navigate(-1)}
        className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-2 px-6 rounded-2xl shadow-md transition-transform transform hover:scale-110"
      >
        <ArrowLeft className="inline-block mr-2" />
        Retour à la page précédente
      </motion.button>

      {/* Citation */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 3.5, duration: 1 }}
        className="mt-10 text-gray-600 italic"
      >
        <p>
          « Même le soleil se couche parfois... mais il finit toujours par
          revenir. »
        </p>
      </motion.div>
    </div>
  );
}
