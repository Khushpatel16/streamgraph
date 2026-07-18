import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { EmptyState } from "./EmptyState";

describe("EmptyState", () => {
  it("renders action link when provided", () => {
    render(
      <MemoryRouter>
        <EmptyState
          title="Nothing here"
          body="Try browsing."
          actionLabel="Browse"
          actionTo="/"
        />
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: "Browse" })).toHaveAttribute("href", "/");
  });
});
