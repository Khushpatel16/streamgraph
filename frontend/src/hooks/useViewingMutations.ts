import { useMutation } from "@apollo/client";
import {
  RATE_TITLE,
  RECORD_VIEWING_PROGRESS,
} from "../graphql/queries";
import { useProfile } from "../context/ProfileContext";

export function useViewingMutations() {
  const { profileId } = useProfile();

  const [recordMut] = useMutation(RECORD_VIEWING_PROGRESS, {
    refetchQueries: ["Home", "Detail"],
  });
  const [rateMut] = useMutation(RATE_TITLE, {
    refetchQueries: ["Home", "Detail"],
  });

  const recordProgress = async (titleId: string, completion: number) => {
    await recordMut({
      variables: { profileId, titleId, completion },
    });
  };

  const rateTitle = async (titleId: string, rating: number) => {
    await rateMut({
      variables: { profileId, titleId, rating },
    });
  };

  return { recordProgress, rateTitle };
}
