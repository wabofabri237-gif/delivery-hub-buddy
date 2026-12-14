import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { getMyAccess } from "./account.functions";
import { isRecoveryHash, type AppRole } from "./auth-rules";

type AuthState = {
  user: User | null;
  session: Session | null;
  loading: boolean;
  recovery: boolean;
  roles: AppRole[];
  error: string | null;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [identity, setIdentity] = useState<{ user: User | null; session: Session | null }>({
    user: null,
    session: null,
  });
  const [loading, setLoading] = useState(true);
  const [recovery, setRecovery] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fetchAccess = useServerFn(getMyAccess);
  const access = useQuery({
    queryKey: ["auth-access", identity.user?.id],
    queryFn: () => fetchAccess(),
    enabled: Boolean(identity.user),
    retry: false,
  });

  useEffect(() => {
    let active = true;
    let version = 0;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    setRecovery(isRecoveryHash(window.location.hash));

    async function verify(session: Session | null, invalidate: boolean) {
      const current = ++version;
      try {
        if (!session) {
          if (active) {
            setIdentity({ user: null, session: null });
            setError(null);
          }
        } else {
          const { data, error: authError } = await supabase.auth.getUser();
          if (!active || current !== version) return;
          if (authError || !data.user) {
            setIdentity({ user: null, session: null });
            setError("Votre session n’a pas pu être vérifiée. Reconnectez-vous.");
          } else {
            setIdentity({ user: data.user, session });
            setError(null);
          }
        }
        if (active && invalidate) {
          await router.invalidate();
          if (session) await queryClient.invalidateQueries();
        }
      } catch {
        if (active && current === version)
          setError("Le service de connexion ne répond pas. Réessayez.");
      } finally {
        if (active && current === version) setLoading(false);
      }
    }

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
      if (event === "SIGNED_OUT") {
        version++;
        setIdentity({ user: null, session: null });
        setRecovery(false);
        setLoading(false);
        void queryClient.cancelQueries().then(() => {
          if (active) queryClient.clear();
        });
      }
      const timer = setTimeout(() => {
        timers.delete(timer);
        if (active)
          void verify(
            session,
            event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED",
          );
      }, 0);
      timers.add(timer);
    });
    void supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return;
      if (sessionError) {
        setError("Impossible de récupérer votre session.");
        setLoading(false);
        return;
      }
      void verify(data.session, false);
    });
    return () => {
      active = false;
      version++;
      timers.forEach(clearTimeout);
      listener.subscription.unsubscribe();
    };
  }, [router, queryClient]);

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) {
      setError("La déconnexion a échoué. Réessayez.");
      return;
    }
    setIdentity({ user: null, session: null });
    await router.navigate({ to: "/auth", search: { next: "/mon-compte" }, replace: true });
  }

  return (
    <AuthContext.Provider
      value={{
        ...identity,
        loading,
        recovery,
        roles: identity.user ? (access.data?.roles ?? []) : [],
        error,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("AuthProvider manquant");
  return value;
}
