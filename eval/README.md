# How the rules are scored

The cases in `blind/` were written by a separate AI agent that was told not to open the rules. Every company in them is made up.

- `*.dev.json` is what I looked at while improving the rules.
- `*.test.json` is what the page reports. The rules were committed before I scored them on it, and I did not tune them afterwards. One bug fix came later, when an example on the page showed that `US$` was being read as a country. It changed no score.

| File | What one case is |
| --- | --- |
| `remote` | a short posting, the location badge on its card, and whether the text takes the badge back |
| `pairs` | two postings and whether they are the same job |
| `prompts` | a message to the homepage chat and which of five things it states |

```bash
npx tsx eval/run.ts dev     # every miss printed
npx tsx eval/run.ts test    # scores only
```

`model-answers.json` holds the answers of Claude Haiku 5.5 to the same cases, one call per case with no examples in the prompt, so anyone can rerun the comparison without calling a model. The prompts are in `run.ts`.

These are short invented texts. They are good for finding out where simple rules break and poor for predicting a score on real postings.
