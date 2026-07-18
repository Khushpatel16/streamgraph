import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { KidsBanner } from "./KidsBanner";
import { ProfileProvider } from "../context/ProfileContext";
import { MockedProvider } from "@apollo/client/testing";
import { PROFILES_QUERY } from "../graphql/queries";

const mocks = [
  {
    request: { query: PROFILES_QUERY },
    result: {
      data: {
        profiles: [
          {
            id: "profile-kids",
            name: "Lil' Stream",
            avatarColor: "#2ECC71",
            isKids: true,
          },
        ],
      },
    },
  },
];

describe("KidsBanner", () => {
  it("shows banner for kids profile", async () => {
    localStorage.setItem("sg.profileId", "profile-kids");
    render(
      <MockedProvider mocks={mocks}>
        <ProfileProvider>
          <MemoryRouter>
            <KidsBanner />
          </MemoryRouter>
        </ProfileProvider>
      </MockedProvider>,
    );
    expect(
      await screen.findByText(/Kids profile — showing G & PG titles only/i),
    ).toBeInTheDocument();
  });
});
