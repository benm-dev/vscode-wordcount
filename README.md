# Word Count

`Word Count` is a lightweight VS Code extension that keeps a live word and
character count for the active Markdown editor in the status bar.

![Word Count in the status bar](images/wordcount.gif)

## What it does

- Activates only for Markdown files
- Shows both word and character counts in the status bar
- Updates as you edit, switch editors, or move between Markdown and non-Markdown files
- Hides the status bar item when the active editor is not Markdown

## Development

1. Install dependencies with `npm install`.
2. Compile the extension with `npm run compile`.
3. Press `F5` in VS Code to launch an Extension Development Host.

Useful scripts:

- `npm run watch` — recompile on file changes
- `npm run lint` — run ESLint
- `npm run format` — apply Prettier formatting
- `npm test` — run the extension test suite

## Testing

The test suite uses `@vscode/test-electron` and covers both the pure counting
helpers and the Markdown-aware status bar behavior.

## Packaging

To build a `.vsix` package locally, run `npx @vscode/vsce package` from the
repository root.

## Security

See [SECURITY.md](SECURITY.md) for the vulnerability reporting process.

## License

[MIT](LICENSE.txt)
