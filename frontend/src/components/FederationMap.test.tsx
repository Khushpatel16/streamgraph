import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { FederationMap } from "./FederationMap";
import type { Title } from "../types";

const title: Title = {
  id: "movie-parasite",
  name: "Parasite",
  personalizedScore: 0.91,
  becauseYouWatched: {
    seedTitleId: "x",
    seedTitleName: "X",
    reason: "Because you watched X",
    recommendations: [{ id: "movie-1", name: "One" }],
  },
};

describe("FederationMap", () => {
  it("lists subgraph owners for Title fields", () => {
    render(<FederationMap title={title} />);
    expect(screen.getByText("Federation map")).toBeInTheDocument();
    expect(screen.getByText("catalog")).toBeInTheDocument();
    expect(screen.getAllByText("recommendations")).toHaveLength(2);
    expect(screen.getByText("profiles")).toBeInTheDocument();
  });
});
