
import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { FaSpinner } from "react-icons/fa";

import api from "../api/axios";

export default function AdminRoute() {
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let active = true;

    api.get("/admin/me")
      .then(() => {
        if (active) setStatus("allowed");
      })
      .catch(() => {
        if (active) setStatus("denied");
      });

    return () => {
      active = false;
    };
  }, []);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center gap-3 bg-dark text-white">
        <FaSpinner className="animate-spin text-2xl text-brand" />
        Checking administrator access...
      </div>
    );
  }

  if (status === "denied") {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
