import {
  ApolloClient,
  ApolloLink,
  HttpLink,
  InMemoryCache,
  split,
} from "@apollo/client";
import { pushQueryLog } from "../lib/queryLog";
import { GraphQLWsLink } from "@apollo/client/link/subscriptions";
import { getMainDefinition } from "@apollo/client/utilities";
import { createClient } from "graphql-ws";

const ROUTER_URL = import.meta.env.VITE_ROUTER_URL || "http://localhost:4000";
const TRENDING_WS_URL =
  import.meta.env.VITE_TRENDING_WS_URL || "ws://localhost:8081/subscriptions";

// All queries/mutations go through the Apollo Router (the supergraph).
const httpLink = new HttpLink({ uri: ROUTER_URL });

// Subscriptions go DIRECTLY to the catalog subgraph over graphql-transport-ws —
// federated subscriptions through the router are an Apollo Enterprise feature.
const wsLink = new GraphQLWsLink(
  createClient({
    url: TRENDING_WS_URL,
    lazy: true,
    retryAttempts: Infinity,
    shouldRetry: () => true,
  }),
);

const splitLink = split(
  ({ query }) => {
    const def = getMainDefinition(query);
    return (
      def.kind === "OperationDefinition" && def.operation === "subscription"
    );
  },
  wsLink,
  httpLink,
);

const loggingLink = new ApolloLink((operation, forward) => {
  const start = performance.now();
  const name = operation.operationName || "anonymous";
  return forward(operation).map((response) => {
    pushQueryLog({
      name,
      ms: performance.now() - start,
      at: new Date().toISOString(),
      ok: !response.errors?.length,
    });
    return response;
  });
});

export const apolloClient = new ApolloClient({
  link: ApolloLink.from([loggingLink, splitLink]),
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: { fetchPolicy: "cache-and-network" },
  },
});

export const endpoints = { ROUTER_URL, TRENDING_WS_URL };
