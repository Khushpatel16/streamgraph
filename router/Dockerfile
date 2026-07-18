# syntax=docker/dockerfile:1
# Apollo Router serving the pre-composed supergraph. Run router/compose.sh first
# to generate supergraph.graphql (committed / built before this image).
FROM ghcr.io/apollographql/router:v1.58.0

COPY router.yaml /dist/config/router.yaml
COPY supergraph.graphql /dist/config/supergraph.graphql

# The base image's entrypoint launches the router using these paths.
ENV APOLLO_ROUTER_CONFIG_PATH=/dist/config/router.yaml
ENV APOLLO_ROUTER_SUPERGRAPH_PATH=/dist/config/supergraph.graphql

# 4000 = GraphQL, 8088 = health, 9090 = Prometheus metrics
EXPOSE 4000 8088 9090
