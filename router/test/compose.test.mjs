import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  assertSupergraphComposes,
  readCommittedSupergraph,
} from "../lib/compose-supergraph.mjs";

describe("supergraph composition", () => {
  it("composes all three subgraph SDLs without errors", () => {
    const sdl = assertSupergraphComposes();
    assert.match(sdl, /type Query/);
    assert.match(sdl, /type Mutation/);
    assert.match(sdl, /addToWatchlist/);
    assert.match(sdl, /personalizedScore/);
    assert.match(sdl, /type Title/);
    assert.match(sdl, /key: "id"/);
  });

  it("committed supergraph.graphql includes federation primitives", () => {
    const sdl = readCommittedSupergraph();
    assert.match(sdl, /addToWatchlist/);
    assert.match(sdl, /removeFromWatchlist/);
    assert.match(sdl, /recommendedForYou/);
  });
});
