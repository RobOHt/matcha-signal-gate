# Matcha Signal Gate

**Live page** https://roboht.github.io/matcha-signal-gate/

I used [Matcha](https://matcha.fm) to look for remote work from Canada and ran into three things. This repository has a small working fix for each, and the page lets you try them on your own text.

![The page after the checks, with five cards merged into one](docs/uat/after-desktop.png)

## What I ran into

1. **One job, five cards.** On December 21, 2026, five cards in a row on the first page of featured jobs were the same 360dialog role, word for word. That page had 85 cards, and 12 of them repeated a job already on it.
2. **Remote with office days.** A MedMe Health posting with remote badges asks for two to three days a week in a Toronto office. It adds that remote candidates may be considered as an exception.
3. **The chat asked twice.** After "New grad AI or full-stack software engineer" the homepage chat asked for my level. Across eight messages that state 36 things, it missed 7.

I checked all three again on December 23. The page links to the postings and does not copy them.

## What is here

| Path | What it does |
| --- | --- |
| `src/dedupe.ts` | Decides whether two postings are the same job and says why. Handles new titles, light edits, renamed companies and translations between English, French, German and Spanish. |
| `src/remote.ts` | Compares the text of a posting with its location badge, one sentence at a time, and returns the sentence that breaks it. |
| `src/chat.ts` | Finds what a job seeker already said, so the chat can skip that question. |
| `src/prompt.ts` | The short prompt that did better than my rules on the same messages. |
| `sql/001_one_row_per_job.sql` | One row per job, rebuilt from its postings on every ingest, so a second crawl changes nothing. |
| `web/` | The page. It runs the SQL in PostgreSQL compiled to WebAssembly ([PGlite](https://pglite.dev)). |
| `eval/` | The test cases, the model's answers and the script that scores both. |

## How often it is right

A separate AI agent that never saw the rules wrote these cases, with made up companies. Claude Haiku 5.5 got the same cases with a plain prompt.

| Check | Rules alone | Small model alone | Either one |
| --- | --- | --- | --- |
| Copies of a job, 50 pairs | 24 of 25 caught, 1 false alarm | 25 of 25, none | |
| Text that breaks the badge, 60 postings | 21 of 30 caught, 1 false alarm | 28 of 30, none | 30 of 30, 1 false alarm |
| Things said in chat, 60 messages | 160 of 175 found, 6 false alarms | 174 of 175, none | 175 of 175, 6 false alarms |

The small model is better on every row. The rules are free and instant, so I would let them merge the obvious copies and ask the model about the rest. The cases are short and invented, so real postings will score differently.

## Run it

```bash
npm install
npm test          # 50 tests, 8 of them run the SQL in a real PostgreSQL engine
npm run eval      # replays the scores above without calling a model
npm run typecheck
npm run dev
```

## What it leaves out

I have not seen Matcha's code, so nothing here is a patch for it. The rules only cover the easy part. Finding the jobs in the first place and judging whether one fits a person are the hard parts.

The first version, from December 22, had mistakes that this one fixes. Its SQL counted a job again on every crawl, its chat fix was only tested on the messages it was written for, and it copied listings from Matcha that are now links.
