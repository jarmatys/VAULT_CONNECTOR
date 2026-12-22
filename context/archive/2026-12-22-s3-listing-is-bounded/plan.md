# Plan: s3-listing-is-bounded

## Findings

- The page parser rescanned the rest of the document for every element left open.
- The listing loop ended only on a missing token or on too many kept files.

## Phases

### Phase 1: one-pass parser, bounded loop

- Tests first: a page of unclosed tags at the size cap, a listing without an end, a listing of slow pages.
- Done when they pass and the adapter's contract tests stay green.

## Progress

- [x] Phase 1: the new tests fail without the change and pass with it; the 87 S3 tests are green.

## Decisions (auto)

- Twice the full pages, not one extra: a store may answer short pages.
- A listing over a minute answers `source.unavailable`, which the sync retries; too many pages answer `source.too_large`, as before for a bucket over the cap.
