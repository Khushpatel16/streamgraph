import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { composeServices } from "@apollo/composition";
import { parse } from "graphql";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

export function composeSupergraph() {
  const services = [
    {
      name: "catalog",
      url: "http://localhost:8081/graphql",
      typeDefs: parse(
        readFileSync(
          join(ROOT, "subgraphs/catalog/src/main/resources/schema/catalog.graphqls"),
          "utf8",
        ),
      ),
    },
    {
      name: "profiles",
      url: "http://localhost:8082/graphql",
      typeDefs: parse(
        readFileSync(
          join(ROOT, "subgraphs/profiles/src/main/resources/schema/profiles.graphqls"),
          "utf8",
        ),
      ),
    },
    {
      name: "recommendations",
      url: "http://localhost:8083/graphql",
      typeDefs: parse(
        readFileSync(
          join(
            ROOT,
            "subgraphs/recommendations/src/main/resources/schema/recommendations.graphqls",
          ),
          "utf8",
        ),
      ),
    },
  ];

  return composeServices(services);
}

export function assertSupergraphComposes() {
  const result = composeSupergraph();
  if (result.errors?.length) {
    throw new Error(
      `Supergraph composition failed:\n${result.errors.map((e) => e.message).join("\n")}`,
    );
  }
  if (!result.supergraphSdl?.includes("type Title")) {
    throw new Error("Composed supergraph missing Title entity");
  }
  return result.supergraphSdl;
}

export function readCommittedSupergraph() {
  const path = join(ROOT, "router/supergraph.graphql");
  if (!existsSync(path)) throw new Error("router/supergraph.graphql not found");
  return readFileSync(path, "utf8");
}
