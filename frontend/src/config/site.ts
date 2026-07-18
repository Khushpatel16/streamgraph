/** Single source for portfolio / GitHub links. Set VITE_GITHUB_REPO=username/repo at build. */
const repo = import.meta.env.VITE_GITHUB_REPO || "YOUR_USERNAME/streamgraph";

export const siteConfig = {
  name: "StreamGraph",
  tagline: "Federated GraphQL streaming catalog",
  githubRepo: repo,
  githubUrl: `https://github.com/${repo}`,
  docs: {
    architecture: `https://github.com/${repo}/blob/main/docs/architecture.md`,
    testing: `https://github.com/${repo}/blob/main/docs/TESTING.md`,
    portfolio: `https://github.com/${repo}/blob/main/docs/PORTFOLIO.md`,
    contributing: `https://github.com/${repo}/blob/main/CONTRIBUTING.md`,
  },
  ciBadge: `https://github.com/${repo}/actions/workflows/ci.yml/badge.svg`,
  ciUrl: `https://github.com/${repo}/actions/workflows/ci.yml`,
  subgraphCount: 3,
} as const;
