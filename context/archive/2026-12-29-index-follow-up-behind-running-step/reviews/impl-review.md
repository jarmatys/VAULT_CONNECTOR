# Implementation review: index-follow-up-behind-running-step

Verdict: approve. The diff matches the plan: the two enqueue helpers pass `whileRunning: "follow-up"`, the jobs pin moves
to ^0.1.28 (which brings core 0.2.14), and two tests reproduce the lost enqueue (red on 0.1.22, green on 0.1.28). A burst
of syncs still merges into one pending step and at most one follow-up waits behind a running step, so the queue cannot
grow with the number of pushes. No schema change in VC, no leaks, no non-English text outside `context/`. No findings.
