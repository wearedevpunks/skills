# Bug Issue Template

The body of every Bug ticket in every provider. Keep every heading in this
order. Write `unknown` under a heading the Ticket Source cannot fill.

Title: `<affected surface>: <observed symptom>`, in one line.

```markdown
## Signal

What the Ticket Source observed, in one or two sentences.

## Expected

The behavior that should occur, or `unknown`.

## Evidence

- <log line, sample, trace, screenshot, or recording> (<source>, <observed at>)

## Reproduction

1. <step>, or `unknown`

## Source

- Ticket Source: <human | Retrospective Run | alert | Observability Sweep>
- Source key: <stable identity of the source event>
- Observed at: <ISO-8601 timestamp>
- Environment: <service, deployment, or URL>, or `unknown`

## Links

- <related issue, pull request, run, or dashboard>, or `none`
```
