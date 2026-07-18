import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { MockedProvider } from "@apollo/client/testing";
import { ProfileGatePage } from "./ProfileGatePage";
import { PROFILES_QUERY, PROFILE_STATS_QUERY } from "../graphql/queries";
import { ProfileProvider } from "../context/ProfileContext";
import { ToastProvider } from "../context/ToastContext";

const mocks = [
  {
    request: { query: PROFILES_QUERY },
    result: {
      data: {
        profiles: [
          {
            id: "profile-1",
            name: "Alex",
            avatarColor: "#E50914",
            isKids: false,
          },
        ],
      },
    },
  },
  {
    request: { query: PROFILE_STATS_QUERY },
    result: {
      data: {
        profiles: [
          {
            id: "profile-1",
            name: "Alex",
            isKids: false,
            viewingHistory: [{ titleId: "t1" }],
            watchlist: [{ id: "t2" }],
          },
        ],
      },
    },
  },
  {
    request: { query: PROFILE_STATS_QUERY },
    result: {
      data: {
        profiles: [
          {
            id: "profile-1",
            name: "Alex",
            isKids: false,
            viewingHistory: [{ titleId: "t1" }],
            watchlist: [{ id: "t2" }],
          },
        ],
      },
    },
  },
];

describe("ProfileGatePage", () => {
  it("renders profile picker", async () => {
    render(
      <MockedProvider mocks={mocks}>
        <ToastProvider>
          <ProfileProvider>
            <MemoryRouter>
              <ProfileGatePage />
            </MemoryRouter>
          </ProfileProvider>
        </ToastProvider>
      </MockedProvider>,
    );
    expect(screen.getByText("Who's watching?")).toBeInTheDocument();
    expect(await screen.findByText("Alex")).toBeInTheDocument();
  });
});
