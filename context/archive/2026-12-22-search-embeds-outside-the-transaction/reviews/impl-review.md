# Implementation review: search-embeds-outside-the-transaction

- No other call to the model runs inside a transaction: the index step embeds before it writes. OK.

Verdict: approve.
