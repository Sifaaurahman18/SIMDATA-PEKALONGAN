import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Skeleton } from "../ui/Skeleton";
import { api } from "../../lib/api";
import type { Role } from "../../lib/roles";

export interface CurrentUser {
  id: number;
  full_name: string;
  email: string;
  unit: string;
  role: Role;
}

type AuthState =
  | { status: "checking" }
  | { status: "ok"; user: CurrentUser }
  | { status: "denied" };

/**
 * Penjaga rute /app. Status login selalu ditanyakan ke backend (cookie httpOnly),
 * bukan dibaca dari penyimpanan browser. Gagal apa pun = dianggap belum login.
 */
export function RequireAuth({
  children,
}: {
  children: (user: CurrentUser) => ReactNode;
}) {
  const location = useLocation();
  const [state, setState] = useState<AuthState>({ status: "checking" });

  useEffect(() => {
    let active = true;
    api
      .get<CurrentUser>("/auth/me")
      .then(({ data }) => active && setState({ status: "ok", user: data }))
      .catch(() => active && setState({ status: "denied" }));
    return () => {
      active = false;
    };
  }, [location.pathname]);

  if (state.status === "checking") {
    return (
      <div aria-busy="true" className="mx-auto max-w-content p-6">
        <Skeleton className="h-8 w-48" />
      </div>
    );
  }
  if (state.status === "denied") {
    return <Navigate to="/masuk" replace state={{ from: location.pathname }} />;
  }
  return <>{children(state.user)}</>;
}
