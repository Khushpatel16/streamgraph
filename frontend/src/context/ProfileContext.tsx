import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { useQuery } from "@apollo/client";
import { PROFILES_QUERY } from "../graphql/queries";
import type { Profile } from "../types";

interface Ctx {
  profiles: Profile[];
  profileId: string;
  setProfileId: (id: string) => void;
  currentProfile?: Profile;
  loading: boolean;
}

const ProfileContext = createContext<Ctx | undefined>(undefined);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const { data, loading } = useQuery<{ profiles: Profile[] }>(PROFILES_QUERY);
  const profiles = data?.profiles ?? [];

  const [profileId, setProfileIdState] = useState<string>(
    () => localStorage.getItem("sg.profileId") || "profile-1",
  );
  const setProfileId = (id: string) => {
    localStorage.setItem("sg.profileId", id);
    setProfileIdState(id);
  };

  const currentProfile = profiles.find((p) => p.id === profileId);

  return (
    <ProfileContext.Provider
      value={{ profiles, profileId, setProfileId, currentProfile, loading }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile(): Ctx {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile must be used within ProfileProvider");
  return ctx;
}
