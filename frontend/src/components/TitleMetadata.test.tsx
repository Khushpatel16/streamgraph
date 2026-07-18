import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TitleMetadata } from "./TitleMetadata";
import { ToastProvider } from "../context/ToastContext";

describe("TitleMetadata", () => {
  it("renders catalog-owned fields", () => {
    render(
      <ToastProvider>
        <TitleMetadata
          title={{
            id: "movie-test",
            name: "Test",
            voteCount: 1200,
            popularity: 42.5,
            originalLanguage: "en",
            tmdbId: 99,
            keywords: ["space", "future"],
          }}
        />
      </ToastProvider>,
    );
    expect(screen.getByText("Catalog metadata")).toBeInTheDocument();
    expect(screen.getByText("1,200")).toBeInTheDocument();
    expect(screen.getByText("space")).toBeInTheDocument();
    expect(screen.getByText("movie-test")).toBeInTheDocument();
  });
});
