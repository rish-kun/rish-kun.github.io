/**
 * The loop these notes describe, as data: Figure 1 and the page cover are
 * both drawn from it. It is a design, taken from the harness README
 * (private repository). There are no numbers here on purpose.
 */

/** One iteration, in order. */
export const iteration = [
  { title: "Read", text: "The proposer reads the results of past runs." },
  { title: "Propose", text: "It proposes one change." },
  { title: "Run", text: "The change runs on paired tasks: same task, same seed." },
  { title: "Gate", text: "Does it beat the measured noise?" },
];

/** What the gate can decide. `short` is the one-word form used on the cover. */
export const outcomes = [
  { title: "Yes: keep it", text: "The change stays.", short: "Keep", kept: true },
  { title: "No: drop it", text: "The agent stays as it was.", short: "Drop", kept: false },
];
