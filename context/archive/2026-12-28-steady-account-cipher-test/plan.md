# Plan: steady-account-cipher-test

## Findings

- `sealText` returns `vce1.` plus base64url of a random IV, the ciphertext and the tag, so any two-letter string turns up
  in it by chance (1.8% of random values of that length held "Za").
- A leak means the plain text sits in the stored value: as the whole string in the sealed text, or as its UTF-8 bytes in
  the decoded payload. The accented test text is 31 bytes long, so neither appears by chance.

## Phases

### Phase 1: test only

- `src/vault/content/account-cipher.test.ts`: replace `not.toContain("Za")` with two checks: the sealed string does not
  contain the whole plain text, and the decoded payload does not contain its UTF-8 bytes.
- Done when: the test file is green 20 runs in a row; the payload check fails when `sealText` is sabotaged to append the
  plain text; typecheck, lint and the unit suite are green; the pull request's checks are green.

## Progress

- [x] Phase 1: test only. 20 runs of the file green; sabotage (plain text appended to the payload) fails the test with
  `expected true to be false`; cipher restored, `account-cipher.ts` unchanged.
