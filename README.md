[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce) [![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/syarifuddin14okt-svg/make-fun-json-flat-01/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard) [![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/syarifuddin14okt-svg/make-fun-json-flat-01/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

# Fastest Nested JSON Flattener to Dotted CSV

Flattens a JSON array of nested objects into a dotted-column CSV table:
columns are every flattened path, sorted in JavaScript's default string
order, cells quoted only when they contain a comma, quote, CR, or LF.

## How it works

`main.ts` (plain JavaScript for Node.js 22) parses the input once with
`JSON.parse`, walks each row recording `(column id, cell)` pairs —
arrays become compact `JSON.stringify` text, nulls empty cells — then
sorts the column names once. Sparse tables are written with prebuilt
comma runs between present cells; dense tables fill a row array and
join it. It reads the only file in `/input` and writes the matching
`.out` file in `/output` (directories overridable via
`MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR` for local testing).

## Run

```sh
node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
