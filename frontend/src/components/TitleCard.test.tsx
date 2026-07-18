import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { TitleCard } from "./TitleCard";

describe("TitleCard", () => {
  it("renders title name and progress bar", () => {
    render(
      <TitleCard
        title={{
          id: "movie-parasite",
          name: "Parasite",
          posterUrl: "https://example.com/poster.jpg",
          year: 2019,
          voteAverage: 8.5,
        }}
        progress={0.42}
        onSelect={() => {}}
      />,
    );
    expect(screen.getByText("Parasite")).toBeInTheDocument();
    expect(screen.getByLabelText("42% watched")).toBeInTheDocument();
  });
});
