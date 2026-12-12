import type { ReactNode } from "react";
import { Navigate, useOutletContext } from "react-router-dom";
import type { Role } from "../../lib/roles";
import type { CurrentUser } from "./RequireAuth";

/** Penjaga rute berdasarkan peran. Backend tetap memeriksa ulang di setiap endpoint. */
export function RoleGate({
  allow,
  children,
}: {
  allow: Role[];
  children: ReactNode;
}) {
  const user = useOutletContext<CurrentUser>();
  return allow.includes(user.role) ? (
    <>{children}</>
  ) : (
    <Navigate to="/app" replace />
  );
}
