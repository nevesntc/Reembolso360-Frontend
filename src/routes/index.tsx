import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { AUTH_TOKEN_KEY } from "@/services/api";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  useEffect(() => {
    const has = typeof window !== "undefined" && localStorage.getItem(AUTH_TOKEN_KEY);
    navigate({ to: has ? "/dashboard" : "/login" });
  }, [navigate]);
  return null;
}
