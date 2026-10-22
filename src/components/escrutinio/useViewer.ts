"use client";

import { useSession } from "next-auth/react";
import { canVote, canCreateTopics, isDirector } from "@/lib/roles";
import { primaryGoverningRole } from "@/lib/acta";

// Quién está mirando y qué puede hacer, a partir de los roles efectivos que el
// token ya trae calculados.
export function useViewer() {
  const { data: session, status } = useSession();
  const user = session?.user as
    | {
        id?: string;
        name?: string | null;
        image?: string | null;
        roles?: string[];
        isAdmin?: boolean;
        impersonating?: boolean;
        realName?: string;
      }
    | undefined;
  const roles = user?.roles ?? [];
  const isAdmin = !!user?.isAdmin;
  return {
    status,
    user,
    userId: user?.id,
    roles,
    isAdmin,
    isDir: isDirector(roles) || isAdmin,
    canVote: canVote(roles),
    canCreate: canCreateTopics(roles),
    cargo: primaryGoverningRole(roles) ?? (roles.includes("PROFESOR") ? "PROFESOR" : null),
  };
}
