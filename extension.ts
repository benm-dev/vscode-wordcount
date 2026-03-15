import {
  Disposable,
  StatusBarAlignment,
  window,
  workspace,
} from 'vscode';
import type {
  ExtensionContext,
  StatusBarItem,
  TextDocumentChangeEvent,
  TextEditor,
} from 'vscode';

import { getMarkdownWordCountDetails } from './wordCount';

type WordCountStatusBarItem = Pick<
  StatusBarItem,
  'text' | 'tooltip' | 'show' | 'hide' | 'dispose'
>;
type StatusBarItemFactory = () => WordCountStatusBarItem;

let wordCounter: WordCounter | undefined;
let controller: WordCounterController | undefined;

export function activate(context: ExtensionContext): void {
  deactivate();

  wordCounter = new WordCounter();
  controller = new WordCounterController(wordCounter);

  context.subscriptions.push(wordCounter, controller);
}

export function deactivate(): void {
  controller?.dispose();
  wordCounter?.dispose();

  controller = undefined;
  wordCounter = undefined;
}

export class WordCounter implements Disposable {
  private statusBarItem: WordCountStatusBarItem | undefined;

  public constructor(
    private readonly createStatusBarItem: StatusBarItemFactory = () =>
      window.createStatusBarItem(StatusBarAlignment.Left),
  ) {}

  public updateWordCount(
    editor: TextEditor | undefined = window.activeTextEditor,
  ): void {
    const document = editor?.document;
    const countDetails = document
      ? getMarkdownWordCountDetails(document)
      : undefined;

    if (!countDetails) {
      this.statusBarItem?.hide();
      return;
    }

    const statusBarItem = (this.statusBarItem ??= this.createStatusBarItem());
    statusBarItem.text = countDetails.text;
    statusBarItem.tooltip = countDetails.tooltip;
    statusBarItem.show();
  }

  public dispose(): void {
    this.statusBarItem?.dispose();
    this.statusBarItem = undefined;
  }
}

class WordCounterController implements Disposable {
  private readonly disposable: Disposable;

  public constructor(private readonly wordCounter: WordCounter) {
    this.wordCounter.updateWordCount();
    this.disposable = Disposable.from(
      window.onDidChangeActiveTextEditor((editor) => {
        this.wordCounter.updateWordCount(editor);
      }),
      window.onDidChangeTextEditorSelection((event) => {
        this.wordCounter.updateWordCount(event.textEditor);
      }),
      workspace.onDidChangeTextDocument((event) => {
        this.handleTextDocumentChange(event);
      }),
    );
  }

  public dispose(): void {
    this.disposable.dispose();
  }

  private handleTextDocumentChange(event: TextDocumentChangeEvent): void {
    const activeEditor = window.activeTextEditor;

    if (
      activeEditor?.document.uri.toString() === event.document.uri.toString()
    ) {
      this.wordCounter.updateWordCount(activeEditor);
    }
  }
}
