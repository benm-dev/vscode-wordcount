import type { TextDocument } from 'vscode';

export interface WordCountDetails {
  readonly wordCount: number;
  readonly characterCount: number;
  readonly text: string;
  readonly tooltip: string;
}

type WordCountDocument = Pick<TextDocument, 'getText' | 'languageId'>;

export function getWordCount(text: string): number {
  const normalizedText = text
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return normalizedText === '' ? 0 : normalizedText.split(' ').length;
}

export function getCharacterCount(text: string): number {
  return text.length;
}

export function getMarkdownWordCountDetails(
  document: WordCountDocument,
): WordCountDetails | undefined {
  if (document.languageId !== 'markdown') {
    return undefined;
  }

  const text = document.getText();
  const wordCount = getWordCount(text);
  const characterCount = getCharacterCount(text);
  const wordLabel = wordCount === 1 ? '1 Word' : `${wordCount} Words`;
  const charLabel = characterCount === 1 ? '1 Char' : `${characterCount} Chars`;

  return {
    wordCount,
    characterCount,
    text: `$(pencil) ${wordLabel}, ${charLabel}`,
    tooltip: `Word count: ${wordCount}\nCharacter count: ${characterCount}`,
  };
}
