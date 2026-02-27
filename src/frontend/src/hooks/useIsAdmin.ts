import { useQuery } from "@tanstack/react-query";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";

export function useIsAdmin(): { isAdmin: boolean; isLoading: boolean } {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  const isAnonymous = !identity || identity.getPrincipal().isAnonymous();

  const { data, isLoading } = useQuery<boolean>({
    queryKey: ["isCallerAdmin", identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching && !isAnonymous,
  });

  if (isAnonymous) {
    return { isAdmin: false, isLoading: false };
  }

  return {
    isAdmin: data ?? false,
    isLoading: isFetching || isLoading,
  };
}
