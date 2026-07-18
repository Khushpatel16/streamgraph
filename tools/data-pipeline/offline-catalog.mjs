// Offline / keyless catalog generator. Produces a schema-IDENTICAL data/catalog.json
// to fetch-catalog.mjs, but from a curated set of real, recognizable titles with
// placeholder artwork — so the whole supergraph runs and deploys with NO TMDB key.
// The moment TMDB_API_KEY is set, build-all.mjs runs the live TMDB fetch instead.
//
// The metadata (titles, years, genres, runtimes, ~ratings, overviews) is real;
// posters/backdrops are generated placeholders (no TMDB images without a key).

import { writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, "..", "..", "data");

// [type, name, year, runtimeMin, [genres], voteAvg, maturity, [keywords], overview, lang?]
const RAW = [
  ["MOVIE", "The Shawshank Redemption", 1994, 142, ["Drama", "Crime"], 8.7, "R", ["prison", "friendship", "hope"], "Two imprisoned men bond over years, finding solace and eventual redemption through acts of decency."],
  ["MOVIE", "The Godfather", 1972, 175, ["Drama", "Crime"], 8.7, "R", ["mafia", "family", "organized crime"], "The aging patriarch of an organized-crime dynasty transfers control to his reluctant son."],
  ["MOVIE", "Pulp Fiction", 1994, 154, ["Thriller", "Crime"], 8.5, "R", ["nonlinear", "hitman", "dark comedy"], "The lives of two mob hitmen, a boxer, and a gangster's wife intertwine in four tales of violence."],
  ["MOVIE", "The Dark Knight", 2008, 152, ["Action", "Crime", "Drama", "Thriller"], 8.5, "PG-13", ["superhero", "batman", "joker"], "Batman faces the Joker, a criminal mastermind bent on plunging Gotham City into anarchy."],
  ["MOVIE", "Forrest Gump", 1994, 142, ["Drama", "Romance", "Comedy"], 8.5, "PG-13", ["feel-good", "history", "life"], "The decades-long journey of a kind-hearted man who unwittingly witnesses defining moments of the 20th century."],
  ["MOVIE", "Inception", 2010, 148, ["Science Fiction", "Action", "Adventure", "Thriller"], 8.4, "PG-13", ["dreams", "heist", "mind-bending"], "A thief who steals corporate secrets through dream-sharing is given a chance to erase his past."],
  ["MOVIE", "The Matrix", 1999, 136, ["Science Fiction", "Action"], 8.2, "R", ["virtual reality", "dystopia", "chosen one"], "A hacker discovers reality is a simulation and joins a rebellion against its machine masters."],
  ["MOVIE", "Interstellar", 2014, 169, ["Science Fiction", "Adventure", "Drama"], 8.4, "PG-13", ["space", "wormhole", "fatherhood"], "Explorers travel through a wormhole near Saturn in search of a new home for humanity."],
  ["MOVIE", "Parasite", 2019, 132, ["Drama", "Thriller", "Comedy"], 8.5, "R", ["class", "satire", "twist"], "A poor family schemes to become employed by a wealthy household, with unexpected consequences.", "ko"],
  ["MOVIE", "Whiplash", 2014, 106, ["Drama", "Music"], 8.4, "R", ["jazz", "ambition", "mentor"], "A young drummer enrolls at a cut-throat conservatory under a ruthless, abusive instructor."],
  ["MOVIE", "Gladiator", 2000, 155, ["Action", "Adventure", "Drama"], 8.2, "R", ["rome", "revenge", "empire"], "A betrayed Roman general fights as a gladiator to avenge the murder of his family."],
  ["MOVIE", "Back to the Future", 1985, 116, ["Science Fiction", "Adventure", "Comedy"], 8.3, "PG", ["time travel", "feel-good"], "A teenager is sent back to 1955 in a time-traveling DeLorean and must ensure his parents fall in love."],
  ["MOVIE", "Jurassic Park", 1993, 127, ["Science Fiction", "Adventure"], 8.2, "PG-13", ["dinosaurs", "theme park", "survival"], "Cloned dinosaurs break loose at a soon-to-open island theme park."],
  ["MOVIE", "E.T. the Extra-Terrestrial", 1982, 115, ["Science Fiction", "Adventure", "Family"], 7.9, "PG", ["alien", "friendship", "feel-good"], "A lonely boy befriends a stranded alien and helps it find a way home."],
  ["MOVIE", "Blade Runner", 1982, 117, ["Science Fiction", "Thriller"], 8.1, "R", ["dystopia", "replicants", "noir"], "A blade runner hunts rogue bioengineered replicants in a decaying future Los Angeles."],
  ["MOVIE", "Alien", 1979, 117, ["Science Fiction", "Horror"], 8.1, "R", ["space", "monster", "survival"], "The crew of a commercial spaceship is stalked by a deadly extraterrestrial organism."],
  ["MOVIE", "The Shining", 1980, 146, ["Horror", "Thriller"], 8.2, "R", ["haunted hotel", "isolation", "madness"], "A writer's winter as caretaker of an isolated hotel descends into supernatural horror."],
  ["MOVIE", "Se7en", 1995, 127, ["Thriller", "Crime", "Mystery"], 8.4, "R", ["serial killer", "detective", "dark"], "Two detectives hunt a serial killer who uses the seven deadly sins as his motives."],
  ["MOVIE", "The Silence of the Lambs", 1991, 118, ["Thriller", "Crime", "Horror"], 8.3, "R", ["serial killer", "fbi", "psychological"], "A young FBI cadet seeks the help of an incarcerated cannibal to catch another killer."],
  ["MOVIE", "Get Out", 2017, 104, ["Horror", "Mystery", "Thriller"], 7.7, "R", ["social thriller", "twist"], "A young man uncovers a disturbing secret when he visits his girlfriend's family estate."],
  ["MOVIE", "A Quiet Place", 2018, 90, ["Horror", "Science Fiction", "Thriller"], 7.5, "PG-13", ["silence", "monsters", "family"], "A family lives in enforced silence to avoid blind creatures that hunt by sound."],
  ["MOVIE", "Hereditary", 2018, 127, ["Horror", "Mystery", "Thriller"], 7.3, "R", ["grief", "occult", "family"], "After the family matriarch dies, a household unravels chilling and sinister ancestral secrets."],
  ["MOVIE", "Mad Max: Fury Road", 2015, 120, ["Action", "Adventure", "Science Fiction"], 8.1, "R", ["post-apocalyptic", "chase", "desert"], "In a desert wasteland, a drifter and a rebel flee a tyrant across a relentless vehicular chase."],
  ["MOVIE", "Raiders of the Lost Ark", 1981, 115, ["Action", "Adventure"], 8.0, "PG", ["archaeology", "adventure"], "Archaeologist Indiana Jones races Nazi forces to recover the legendary Ark of the Covenant."],
  ["MOVIE", "Die Hard", 1988, 132, ["Action", "Thriller"], 8.0, "R", ["christmas", "hostage", "terrorists"], "An off-duty cop single-handedly battles terrorists who seize a Los Angeles skyscraper on Christmas Eve."],
  ["MOVIE", "John Wick", 2014, 101, ["Action", "Thriller"], 7.4, "R", ["assassin", "revenge"], "A retired hitman is pulled back in to seek vengeance against the gangsters who wronged him."],
  ["MOVIE", "Top Gun: Maverick", 2022, 130, ["Action", "Drama"], 8.2, "PG-13", ["fighter pilots", "aviation"], "Maverick trains a new generation of pilots for a dangerous mission while facing the ghosts of his past."],
  ["MOVIE", "Guardians of the Galaxy", 2014, 121, ["Science Fiction", "Action", "Adventure", "Comedy"], 7.9, "PG-13", ["space", "misfits", "feel-good"], "A band of intergalactic misfits reluctantly unite to stop a fanatic from destroying the galaxy."],
  ["MOVIE", "The Martian", 2015, 144, ["Science Fiction", "Adventure", "Drama"], 7.7, "PG-13", ["mars", "survival", "science"], "An astronaut left for dead on Mars improvises to survive and signal Earth for rescue."],
  ["MOVIE", "Arrival", 2016, 116, ["Science Fiction", "Drama", "Mystery"], 7.6, "PG-13", ["aliens", "language", "time"], "A linguist races to communicate with mysterious alien visitors before global tensions ignite."],
  ["MOVIE", "Dune", 2021, 155, ["Science Fiction", "Adventure"], 8.0, "PG-13", ["desert", "prophecy", "epic"], "A noble heir becomes entangled in a deadly war for control of the galaxy's most valuable resource."],
  ["MOVIE", "Star Wars", 1977, 121, ["Science Fiction", "Adventure", "Action", "Fantasy"], 8.2, "PG", ["space opera", "rebellion", "the force"], "A farm boy joins a rebellion to rescue a princess and destroy a planet-killing battle station."],
  ["MOVIE", "Groundhog Day", 1993, 101, ["Comedy", "Fantasy", "Romance"], 8.0, "PG", ["time loop", "feel-good", "redemption"], "A cynical weatherman is trapped reliving the same day until he learns to change."],
  ["MOVIE", "The Princess Bride", 1987, 98, ["Adventure", "Family", "Fantasy", "Romance", "Comedy"], 8.0, "PG", ["fairy tale", "feel-good"], "A grandfather reads a storybook tale of true love, pirates, giants, and revenge."],
  ["MOVIE", "Little Miss Sunshine", 2006, 101, ["Comedy", "Drama"], 7.8, "R", ["road trip", "family", "feel-good"], "A wonderfully dysfunctional family road-trips to get their young daughter into a beauty pageant."],
  ["MOVIE", "School of Rock", 2003, 109, ["Comedy", "Music", "Family"], 7.2, "PG-13", ["feel-good", "teacher", "band"], "A washed-up rocker poses as a substitute teacher and turns his class into a band."],
  ["MOVIE", "Paddington 2", 2017, 103, ["Comedy", "Family", "Adventure"], 7.8, "PG", ["feel-good", "wholesome"], "A lovable, marmalade-loving bear's search for the perfect gift lands him in a heartwarming caper."],
  ["MOVIE", "Titanic", 1997, 194, ["Romance", "Drama"], 7.9, "PG-13", ["ship", "tragedy", "epic"], "A poor artist and a wealthy young woman fall in love aboard the doomed maiden voyage of the RMS Titanic."],
  ["MOVIE", "La La Land", 2016, 128, ["Romance", "Drama", "Comedy", "Music"], 8.0, "PG-13", ["jazz", "dreams"], "A jazz pianist and an aspiring actress fall in love while chasing their dreams in Los Angeles."],
  ["MOVIE", "Pride & Prejudice", 2005, 129, ["Romance", "Drama"], 7.8, "PG", ["period", "regency"], "Sparks fly between headstrong Elizabeth Bennet and the proud Mr. Darcy in Georgian England."],
  ["MOVIE", "When Harry Met Sally", 1989, 96, ["Romance", "Comedy"], 7.7, "R", ["friendship", "feel-good"], "Two friends spend years debating whether men and women can ever truly be just friends."],
  ["MOVIE", "The Notebook", 2004, 123, ["Romance", "Drama"], 7.9, "PG-13", ["love", "memory"], "A poor young man and a rich young woman's enduring love is tested across the decades."],
  ["MOVIE", "Schindler's List", 1993, 195, ["Drama", "History", "War"], 8.6, "R", ["holocaust", "wwii", "true story"], "A German businessman saves more than a thousand Jewish refugees during the Holocaust.", "en"],
  ["MOVIE", "Spirited Away", 2001, 125, ["Animation", "Family", "Fantasy", "Adventure"], 8.5, "PG", ["anime", "magic", "coming of age"], "A sullen girl wanders into a spirit world and must work to free her transformed parents.", "ja"],
  ["MOVIE", "Toy Story", 1995, 81, ["Animation", "Family", "Adventure", "Comedy"], 8.0, "G", ["toys", "friendship"], "A cowboy doll feels threatened when a flashy new space-ranger toy joins the bedroom."],
  ["MOVIE", "The Lion King", 1994, 88, ["Animation", "Family", "Drama", "Adventure"], 8.3, "G", ["africa", "coming of age"], "A guilt-stricken lion cub flees his kingdom, then returns as an adult to reclaim his throne."],
  ["MOVIE", "Finding Nemo", 2003, 100, ["Animation", "Family", "Adventure", "Comedy"], 7.8, "G", ["ocean", "fatherhood"], "A timid clownfish crosses the ocean to rescue his captured son."],
  ["MOVIE", "Spider-Man: Into the Spider-Verse", 2018, 117, ["Animation", "Action", "Adventure", "Science Fiction"], 8.4, "PG", ["multiverse", "coming of age"], "Teen Miles Morales becomes Spider-Man and teams up with heroes from parallel dimensions."],
  ["MOVIE", "Up", 2009, 96, ["Animation", "Family", "Adventure", "Comedy"], 8.0, "PG", ["feel-good", "balloons"], "A grieving elderly widower and an earnest young scout float away to South America by balloon."],
  ["MOVIE", "Coco", 2017, 105, ["Animation", "Family", "Fantasy", "Music"], 8.2, "PG", ["mexico", "family", "music"], "A boy enters the dazzling Land of the Dead to uncover his family's hidden musical history."],
  ["MOVIE", "Shrek", 2001, 90, ["Animation", "Family", "Comedy", "Adventure", "Fantasy"], 7.9, "PG", ["ogre", "fairy tale", "feel-good"], "A grumpy ogre and a talkative donkey set out to rescue a princess from a dragon-guarded keep."],
  ["MOVIE", "How to Train Your Dragon", 2010, 98, ["Animation", "Family", "Adventure", "Fantasy"], 8.1, "PG", ["dragons", "vikings", "friendship"], "A young Viking misfit befriends a feared dragon and changes his tribe forever."],
  ["SHOW", "Stranger Things", 2016, 51, ["Science Fiction", "Horror", "Drama", "Mystery"], 8.6, "PG-13", ["80s", "supernatural"], "A small town uncovers supernatural mysteries and secret experiments after a young boy vanishes."],
  ["SHOW", "Breaking Bad", 2008, 49, ["Drama", "Crime", "Thriller"], 8.9, "R", ["antihero", "drugs"], "A mild-mannered chemistry teacher turned meth manufacturer transforms into a ruthless kingpin."],
  ["SHOW", "The Office", 2005, 22, ["Comedy"], 8.6, "PG-13", ["mockumentary", "workplace", "feel-good"], "The everyday absurdities of office life at a mid-size paper company, filmed documentary-style."],
  ["SHOW", "Game of Thrones", 2011, 57, ["Drama", "Fantasy", "Action", "Adventure"], 8.4, "R", ["medieval", "dragons", "politics"], "Noble families wage brutal war for control of the Iron Throne across a sprawling fantasy realm."],
  ["SHOW", "The Crown", 2016, 58, ["Drama", "History"], 8.2, "PG-13", ["royalty", "britain"], "The political rivalries and romance behind Queen Elizabeth II's long reign."],
  ["SHOW", "Black Mirror", 2011, 60, ["Science Fiction", "Drama", "Thriller", "Mystery"], 8.0, "R", ["technology", "dystopia", "anthology"], "An anthology series exploring the dark, satirical underside of technology and modern society."],
  ["SHOW", "The Mandalorian", 2019, 40, ["Science Fiction", "Action", "Adventure", "Fantasy"], 8.4, "PG-13", ["star wars", "bounty hunter"], "A lone bounty hunter protects a mysterious, powerful child across the lawless outer galaxy."],
  ["SHOW", "Friends", 1994, 22, ["Comedy", "Romance", "Drama"], 8.1, "PG-13", ["feel-good", "friendship"], "Six twenty-something friends navigate love, careers, and life in 1990s Manhattan."],
  ["SHOW", "Wednesday", 2022, 50, ["Comedy", "Horror", "Mystery", "Fantasy"], 8.1, "PG-13", ["gothic", "school"], "Wednesday Addams investigates a monstrous killing spree while attending a peculiar boarding school."],
  ["SHOW", "The Witcher", 2019, 60, ["Fantasy", "Action", "Adventure", "Drama"], 7.9, "R", ["monsters", "magic", "destiny"], "A solitary monster hunter's fate becomes entwined with a powerful sorceress and a young princess."],
];

const GENRE_COLORS = {
  "Science Fiction": "1b2a4a", Action: "3a1f1f", Adventure: "1f3a2e", Horror: "1a1320",
  Romance: "3a1f33", Drama: "26262e", Comedy: "3a341a", Animation: "143a3a",
  Thriller: "2a1a2a", Mystery: "1a1a2e", Fantasy: "2a1f3a", Family: "1f3a3a",
  Crime: "2e1a1a", Music: "3a1f2a", History: "2e2a1a", War: "2a2420",
};

const slug = (s) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const placeholder = (w, h, bg, text) =>
  `https://placehold.co/${w}x${h}/${bg}/ffffff.png?text=${encodeURIComponent(text)}`;

function toTitle([type, name, year, runtime, genres, vote, maturity, keywords, overview, lang], i) {
  const bg = GENRE_COLORS[genres[0]] || "1c1740";
  const popularity =
    Math.round((vote * 6 + Math.max(0, year - 1970) * 0.45 + (RAW.length - i) * 0.2) * 10) / 10;
  return {
    id: `${type === "MOVIE" ? "movie" : "show"}-${slug(name)}`,
    tmdbId: 900000 + i,
    type,
    name,
    overview,
    tagline: null,
    posterUrl: placeholder(342, 513, bg, name),
    backdropUrl: placeholder(1280, 720, bg, name),
    genres,
    year,
    runtimeMinutes: runtime,
    voteAverage: vote,
    voteCount: Math.round(vote * 1200 + (year - 1970) * 30),
    popularity,
    originalLanguage: lang || "en",
    maturityRating: maturity,
    keywords,
  };
}

async function main() {
  const titles = RAW.map(toTitle).sort((a, b) => b.popularity - a.popularity);
  const snapshot = {
    generatedAt: new Date().toISOString(),
    source: "offline-curated",
    attribution:
      "Curated offline dataset of real titles with placeholder artwork. Set TMDB_API_KEY for live TMDB data + posters. Not endorsed or certified by TMDB.",
    count: titles.length,
    titles,
  };
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(join(DATA_DIR, "catalog.json"), JSON.stringify(snapshot, null, 2));
  console.log(
    `✓ wrote ${titles.length} curated titles to data/catalog.json (offline mode — no TMDB key)`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
