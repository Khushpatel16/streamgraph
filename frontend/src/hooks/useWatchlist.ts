import { useMutation, useQuery } from "@apollo/client";
import {
  ADD_TO_WATCHLIST,
  REMOVE_FROM_WATCHLIST,
  WATCHLIST_QUERY,
} from "../graphql/queries";
import { useProfile } from "../context/ProfileContext";
import type { Title } from "../types";

export function useWatchlist() {
  const { profileId } = useProfile();
  const { data, loading, refetch } = useQuery<{
    profile: { id: string; watchlist: Title[] } | null;
  }>(WATCHLIST_QUERY, {
    variables: { profileId },
  });

  const [addMut, { loading: adding }] = useMutation(ADD_TO_WATCHLIST, {
    refetchQueries: ["Home", "Watchlist", "Detail"],
  });
  const [removeMut, { loading: removing }] = useMutation(REMOVE_FROM_WATCHLIST, {
    refetchQueries: ["Home", "Watchlist", "Detail"],
  });

  const ids = new Set(data?.profile?.watchlist?.map((t) => t.id) ?? []);
  const titles = data?.profile?.watchlist ?? [];

  const toggle = async (titleId: string) => {
    if (ids.has(titleId)) {
      await removeMut({ variables: { profileId, titleId } });
    } else {
      await addMut({ variables: { profileId, titleId } });
    }
  };

  const add = async (titleId: string) => {
    if (!ids.has(titleId)) {
      await addMut({ variables: { profileId, titleId } });
    }
  };

  const remove = async (titleId: string) => {
    if (ids.has(titleId)) {
      await removeMut({ variables: { profileId, titleId } });
    }
  };

  return {
    titles,
    ids,
    loading,
    busy: adding || removing,
    isSaved: (id: string) => ids.has(id),
    toggle,
    add,
    remove,
    refetch,
  };
}
