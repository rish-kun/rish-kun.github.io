/**
 * The 25 seed prompts from semantic-cache's offline eval set (one per cluster). The demo warms a
 * toy store with these, then replays other labelled prompts from the same set against it.
 */
export const SEEDS = [
  "How do I sort a list in Python?",
  "How do I create a virtual environment in Python?",
  "How do I read a file in Python?",
  "How do I copy a list in Python?",
  "How do I merge two pandas dataframes?",
  "How do I use std::unique_ptr in C++?",
  "What is the difference between std::vector and std::list?",
  "What does std::move do in C++?",
  "How do I protect shared data with a std::mutex in C++?",
  "How do I link a library to my target in CMake?",
  "How do I undo the last git commit?",
  "How do I remove a stopped docker container?",
  "How do I generate a new SSH key pair?",
  "How do I make a shell script executable?",
  "How do I install an npm package globally?",
  "What does HTTP status code 401 mean?",
  "What is the difference between PUT and PATCH requests?",
  "How do I fix a CORS error in my browser?",
  "What is the difference between an INNER JOIN and a LEFT JOIN?",
  "What does the Cache-Control no-cache directive do?",
  "How long should I boil an egg for a soft yolk?",
  "What causes a solar eclipse?",
  "What is the capital of Australia?",
  "What is the freezing point of water in Celsius?",
  "What year did the French Revolution begin?",
];

export type Preset = { kind: string; prompt: string; expect: "hit" | "miss" };

/** Labelled prompts from the same eval set, all aimed at the first seed. */
export const PRESETS: Preset[] = [
  { kind: "Exact repeat", prompt: "how do i sort a list in  python?", expect: "hit" },
  { kind: "Paraphrase", prompt: "What's the best way to put a Python list in order?", expect: "hit" },
  {
    kind: "Hard negative",
    prompt: "How do I check if a list is already sorted in Python?",
    expect: "miss",
  },
  { kind: "Unrelated", prompt: "How many players are on a rugby union team?", expect: "miss" },
];
