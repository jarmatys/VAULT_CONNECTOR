# Plan review: bump-softure-packages-2026-12-23

Verdict: approved.

- Every package's CHANGELOG between the locked and the newest version was read; only `Migrate` lines that apply to
  this app are module migrations, which `softure migrate` and the test template run.
- Every pin of one package moves together: all four SOFTURE `uses:` pins to the deploy@0.7.25 commit, the deploy CLI
  version everywhere, the backup CLI version with the lockfile. The ci-usage pin is current.
- No owner step, no held package, no new secret.
