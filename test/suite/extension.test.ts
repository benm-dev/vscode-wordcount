import assert from 'node:assert/strict';

import * as vscode from 'vscode';

import { WordCounter } from '../../extension';
import {
  getCharacterCount,
  getMarkdownWordCountDetails,
  getWordCount,
} from '../../wordCount';

suite('Word Count', () => {
  teardown(async () => {
    await vscode.commands.executeCommand('workbench.action.closeAllEditors');
  });

  test('counts words after normalizing tags and whitespace', () => {
    assert.equal(getWordCount('  Hello   <b>world</b>\n\nfrom\tVS Code  '), 5);
    assert.equal(getWordCount(''), 0);
  });

  test('counts raw characters', () => {
    assert.equal(getCharacterCount('Hi!\n'), 4);
  });

  test('builds display details only for markdown documents', () => {
    const markdownDetails = getMarkdownWordCountDetails({
      languageId: 'markdown',
      getText: () => 'Hello world',
    });

    assert.deepEqual(markdownDetails, {
      wordCount: 2,
      characterCount: 11,
      text: '$(pencil) 2 Words, 11 Chars',
      tooltip: 'Word count: 2\nCharacter count: 11',
    });

    const nonMarkdownDetails = getMarkdownWordCountDetails({
      languageId: 'plaintext',
      getText: () => 'Hello world',
    });

    assert.equal(nonMarkdownDetails, undefined);
  });

  test('updates and hides the status bar based on the active editor language', async () => {
    const extension = vscode.extensions.getExtension('benm-dev.wordcount');

    assert.ok(extension, 'Expected the development extension to be available.');
    await extension.activate();

    const statusBarItem = createFakeStatusBarItem();
    const counter = new WordCounter(() => statusBarItem);

    const markdownDocument = await vscode.workspace.openTextDocument({
      language: 'markdown',
      content: 'Hello world again',
    });
    const markdownEditor =
      await vscode.window.showTextDocument(markdownDocument);

    counter.updateWordCount(markdownEditor);

    assert.equal(statusBarItem.visible, true);
    assert.equal(statusBarItem.text, '$(pencil) 3 Words, 17 Chars');
    assert.equal(statusBarItem.tooltip, 'Word count: 3\nCharacter count: 17');

    const textDocument = await vscode.workspace.openTextDocument({
      language: 'plaintext',
      content: 'Hello world again',
    });
    const textEditor = await vscode.window.showTextDocument(textDocument);

    counter.updateWordCount(textEditor);

    assert.equal(statusBarItem.visible, false);

    counter.dispose();
  });
});

interface FakeStatusBarItem {
  text: string;
  tooltip: string | vscode.MarkdownString | undefined;
  visible: boolean;
  show(): void;
  hide(): void;
  dispose(): void;
}

function createFakeStatusBarItem(): FakeStatusBarItem {
  return {
    text: '',
    tooltip: undefined,
    visible: false,
    show() {
      this.visible = true;
    },
    hide() {
      this.visible = false;
    },
    dispose() {
      this.visible = false;
    },
  };
}
