import { UserContext } from "@/context/userContextProvider";
import { RoleEnum } from "@/dto/account";
import { ReactNode, useContext } from "react";

interface RoleGuardProps {
  children: ReactNode;
  allowedRoles?: RoleEnum[];
  fallback?: ReactNode;
}

const RoleGuard = ({
  children,
  allowedRoles,
  fallback = null
}: RoleGuardProps) => {
  const context = useContext(UserContext);

  if (!context) {
    throw new Error("RoleGuard must be used inside UserContextProvider");
  }

  const { user } = context;
  // Require an authenticated user
  if (!user.isLoggedIn || !user.isActive) {
    return <>{fallback}</>;
  }

  // Check allowed roles if specified
  if (
    allowedRoles &&
    !allowedRoles.includes(user.role as RoleEnum)
  ) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

export default RoleGuard;