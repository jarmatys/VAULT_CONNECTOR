# Implementation review: note-parsing-takes-one-pass

- Every other pattern applied to note text was read again: none has two adjacent repetitions that can match the same characters. OK. The commit also carries two minor points: a listing key with an invalid character entity, and one more marker look-alike.

Verdict: approve.
