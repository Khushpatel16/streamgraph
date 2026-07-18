import { gql } from "@apollo/client";

/**
 * Card fields used across rows/search/recommendations. NOTE it includes
 * `personalizedScore(profileId:)` — a recommendations-subgraph field stitched
 * onto the catalog-owned Title by the router. Any query using CARD must declare
 * a $profileId variable. (The trending subscription does NOT use CARD because it
 * connects directly to the catalog subgraph, which can't resolve that field.)
 */
export const CARD_FRAGMENT = gql`
  fragment Card on Title {
    id
    name
    type
    posterUrl
    backdropUrl
    year
    runtimeMinutes
    voteAverage
    genres
    maturityRating
    personalizedScore(profileId: $profileId)
  }
`;

export const PROFILES_QUERY = gql`
  query Profiles {
    profiles {
      id
      name
      avatarColor
      isKids
    }
  }
`;

/** One stitched query touching all three subgraphs: catalog + recommendations + profiles. */
export const HOME_QUERY = gql`
  ${CARD_FRAGMENT}
  query Home($profileId: ID!) {
    rows {
      id
      title
      titles {
        ...Card
      }
    }
    recommendedForYou(profileId: $profileId, limit: 18) {
      score
      reasons
      title {
        ...Card
      }
    }
    trending(limit: 12) {
      ...Card
    }
    profile(id: $profileId) {
      id
      name
      viewingHistory {
        completion
        watchedAt
        title {
          ...Card
        }
      }
      watchlist {
        ...Card
      }
    }
  }
`;

export const WATCHLIST_QUERY = gql`
  ${CARD_FRAGMENT}
  query Watchlist($profileId: ID!) {
    profile(id: $profileId) {
      id
      name
      watchlist {
        ...Card
      }
    }
  }
`;

export const ADD_TO_WATCHLIST = gql`
  ${CARD_FRAGMENT}
  mutation AddToWatchlist($profileId: ID!, $titleId: ID!) {
    addToWatchlist(profileId: $profileId, titleId: $titleId) {
      id
      watchlist {
        ...Card
      }
    }
  }
`;

export const REMOVE_FROM_WATCHLIST = gql`
  ${CARD_FRAGMENT}
  mutation RemoveFromWatchlist($profileId: ID!, $titleId: ID!) {
    removeFromWatchlist(profileId: $profileId, titleId: $titleId) {
      id
      watchlist {
        ...Card
      }
    }
  }
`;

export const RECORD_VIEWING_PROGRESS = gql`
  mutation RecordViewingProgress(
    $profileId: ID!
    $titleId: ID!
    $completion: Float!
  ) {
    recordViewingProgress(
      profileId: $profileId
      titleId: $titleId
      completion: $completion
    ) {
      id
      viewingHistory {
        titleId
        completion
        rating
      }
    }
  }
`;

export const RATE_TITLE = gql`
  mutation RateTitle($profileId: ID!, $titleId: ID!, $rating: Int!) {
    rateTitle(profileId: $profileId, titleId: $titleId, rating: $rating) {
      id
      viewingHistory {
        titleId
        rating
      }
    }
  }
`;

export const PROFILE_STATS_QUERY = gql`
  query ProfileStats {
    profiles {
      id
      name
      isKids
      viewingHistory {
        titleId
      }
      watchlist {
        id
      }
    }
  }
`;

export const CATALOG_STATS_QUERY = gql`
  query CatalogStats {
    genres
    titles(limit: 100) {
      id
    }
  }
`;

export const FILTER_TITLES_QUERY = gql`
  ${CARD_FRAGMENT}
  query FilterTitles(
    $profileId: ID!
    $type: TitleType
    $genres: [String!]
    $yearMin: Int
    $yearMax: Int
    $runtimeMaxMinutes: Int
    $minVoteAverage: Float
  ) {
    titles(
      filter: {
        type: $type
        genres: $genres
        yearMin: $yearMin
        yearMax: $yearMax
        runtimeMaxMinutes: $runtimeMaxMinutes
        minVoteAverage: $minVoteAverage
      }
      limit: 40
    ) {
      ...Card
    }
  }
`;

export const DETAIL_QUERY = gql`
  ${CARD_FRAGMENT}
  query Detail($id: ID!, $profileId: ID!) {
    title(id: $id) {
      ...Card
      tmdbId
      overview
      tagline
      voteCount
      popularity
      originalLanguage
      keywords
      trendingViews
      becauseYouWatched(profileId: $profileId, limit: 12) {
        reason
        seedTitleName
        recommendations {
          ...Card
        }
      }
    }
    profile(id: $profileId) {
      id
      watchlist {
        id
      }
      viewingHistory {
        titleId
        completion
        rating
      }
    }
  }
`;

export const SEARCH_QUERY = gql`
  ${CARD_FRAGMENT}
  query Search($q: String!, $profileId: ID!) {
    search(query: $q, limit: 30) {
      intent {
        rawQuery
        source
        explanation
        filter {
          genres
          moods
          keywords
          type
          yearMin
          yearMax
          runtimeMaxMinutes
          minVoteAverage
        }
      }
      results {
        ...Card
      }
    }
  }
`;

export const GENRES_QUERY = gql`
  query Genres {
    genres
  }
`;

export const TITLES_FILTER_QUERY = gql`
  ${CARD_FRAGMENT}
  query TitlesByType($type: TitleType, $profileId: ID!) {
    titles(filter: { type: $type }, limit: 24) {
      ...Card
    }
  }
`;

export const GENRE_TITLES_QUERY = gql`
  ${CARD_FRAGMENT}
  query GenreTitles($genre: String!, $profileId: ID!) {
    titlesByGenre(genre: $genre, limit: 40) {
      ...Card
    }
  }
`;

export const OPS_QUERY = gql`
  query Ops {
    systemHealth {
      name
      url
      status
      latencyMs
    }
    recommendationHealth {
      circuitState
      degraded
      lastComputeMs
    }
  }
`;

/** Sent over WS directly to the catalog subgraph (all fields are catalog-owned). */
export const TRENDING_SUBSCRIPTION = gql`
  subscription Trending($limit: Int!) {
    trendingNow(limit: $limit) {
      rank
      previousRank
      deltaRank
      views
      title {
        id
        name
        posterUrl
        backdropUrl
        year
        voteAverage
        genres
        maturityRating
      }
    }
  }
`;
