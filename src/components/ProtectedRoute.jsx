// src/components/ProtectedRoute.jsx
import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { Loader2 } from "lucide-react";
import { auth } from "../firebase";

const ADMIN_UID = import.meta.env.VITE_ADMIN_UID?.trim();

const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const [status, setStatus] = useState("loading"); // "loading" | "authorized" | "unauthorized"

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setStatus("unauthorized");
        return;
      }

      if (ADMIN_UID && user.uid !== ADMIN_UID) {
        try {
          await signOut(auth);
        } catch (err) {
          console.error("Erreur lors de la déconnexion d'un compte non autorisé :", err);
        }
        setStatus("unauthorized");
        return;
      }

      setStatus("authorized");
    });

    return () => unsubscribe();
  }, []);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[#040404] text-white flex flex-col items-center justify-center gap-4 px-4">
        <div className="text-3xl font-bold tracking-tight">
          dera<span className="text-[#FF4E00]">.</span>
        </div>
        <div className="flex items-center gap-3 text-sm text-neutral-400">
          <Loader2 className="w-5 h-5 animate-spin text-[#FF4E00]" />
          <span>Vérification de la session administrateur...</span>
        </div>
      </div>
    );
  }

  if (status !== "authorized") {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
