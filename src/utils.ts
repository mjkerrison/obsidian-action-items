import type { Editor } from 'obsidian';
import { customAlphabet } from 'nanoid';

// Alphanumeric-only IDs to satisfy Obsidian block ID constraints
const alphaNum = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const nanoid = customAlphabet(alphaNum, 6);

export function generateBlockId(): string {
  return nanoid();
}

export function findActionItemsHeadingLine(editor: Editor, headingText: string): number | null {
  const lineCount = editor.lineCount();
  const headingRegex = new RegExp(`^#\\s+${escapeRegex(headingText)}\\s*$`, 'i');
  for (let i = 0; i < lineCount; i++) {
    const line = editor.getLine(i);
    if (headingRegex.test(line)) return i;
  }
  return null;
}

export function ensureActionItemsHeading(editor: Editor, headingText: string): number {
  const existing = findActionItemsHeadingLine(editor, headingText);
  if (existing !== null) return existing;
  // Determine insertion point: after YAML frontmatter if present, otherwise top
  const lineCount = editor.lineCount();

  // Find start of frontmatter (allow initial blank lines before the opening ---)
  let firstNonBlank = 0;
  while (firstNonBlank < lineCount && editor.getLine(firstNonBlank).trim().length === 0) {
    firstNonBlank++;
  }

  let insertLine = 0;
  let headingLine: number;

  if (firstNonBlank < lineCount && editor.getLine(firstNonBlank).trim() === '---') {
    // Seek closing ---
    let end = firstNonBlank + 1;
    while (end < lineCount && editor.getLine(end).trim() !== '---') {
      end++;
    }
    if (end < lineCount && editor.getLine(end).trim() === '---') {
      // Insert after closing frontmatter fence
      insertLine = end + 1;
      // Ensure exactly one blank line between frontmatter and header
      const needsLeadingBlank = !(insertLine < lineCount && editor.getLine(insertLine).trim().length === 0);
      const text = `${needsLeadingBlank ? '\n' : ''}# ${headingText}\n\n`;
      editor.replaceRange(text, { line: insertLine, ch: 0 });
      headingLine = insertLine + (needsLeadingBlank ? 1 : 0);
      return headingLine;
    }
    // If no closing fence found, fall through to insert at top with blank line
  }

  // No (valid) frontmatter: insert at very top
  // Preference: one blank line before first header, and keep one blank line after header
  const prefix = `\n# ${headingText}\n\n`;
  editor.replaceRange(prefix, { line: 0, ch: 0 });
  // We inserted a leading blank line, so the heading is now on line 1
  return 1;
}

export function appendTaskUnderHeading(
  editor: Editor,
  headingLine: number,
  taskLine: string,
  opts?: { prepend?: boolean }
) {
  const prepend = opts?.prepend === true;
  const lineCount = editor.lineCount();
  const nextH1 = findNextH1(editor, headingLine);
  const endLine = nextH1 ?? lineCount;

  let insertLine: number;
  if (prepend) {
    // Insert at the top of the section, just after the header and an optional single blank line
    const afterHeader = headingLine + 1;
    if (isBlank(editor, afterHeader)) {
      insertLine = Math.min(endLine, afterHeader + 1);
    } else {
      insertLine = Math.min(endLine, afterHeader);
    }
  } else {
    // Append at end of section
    insertLine = endLine;
    // If section is empty, ensure exactly one blank line between header and first task
    if (insertLine === headingLine + 1) {
      insertLine = isBlank(editor, insertLine) ? headingLine + 2 : headingLine + 1;
    }
  }

  const insertPos = { line: insertLine, ch: 0 };
  const text = taskLine + '\n';
  editor.replaceRange(text, insertPos);
}

function findNextH1(editor: Editor, headingLine: number): number | null {
  const lineCount = editor.lineCount();
  const h1Regex = /^#\s+/;
  for (let i = headingLine + 1; i < lineCount; i++) {
    if (h1Regex.test(editor.getLine(i))) return i;
  }
  return null;
}

function isBlank(editor: Editor, line: number): boolean {
  const lineCount = editor.lineCount();
  if (line < 0 || line >= lineCount) return true;
  return editor.getLine(line).trim().length === 0;
}

export function normalizeTaskLine(userText: string): string {
  let line = userText.trim();
  if (!line.startsWith('- [')) {
    line = `- [ ] ${line}`;
  }
  return line;
}

function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
