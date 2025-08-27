# Action Items Capturer (Obsidian Plugin)

Capture a task while taking notes, add a block reference link in place, and collect all tasks under a single "Action Items" section at the top of the note.

## Workflow

- Invoke the command "Capture Action Item" (assign a hotkey in Obsidian).
- A modal appears to enter a task line (Tasks plugin format). Example: `- [ ] Follow up with Alice tomorrow 🔁 every week ⏳ 2025-09-01`.
- On submit:
  - A short block ID is generated and appended to the task line, e.g. `^abc123`.
  - An inline block link `[[#^abc123]]` is inserted at your cursor so you can continue typing in context.
  - The plugin ensures an `# Action Items` H1 exists at the top of the note and appends the task under it.
- If you cancel the modal, nothing is changed.

## Settings

- Section heading: Customize the H1 under which tasks are collected (default: `Action Items`).
- Space before link: Whether to insert a leading space before the inline `[[#^...]]` link.
- Prepend new tasks: Choose whether new tasks are added at the top of the section or appended at the bottom (default: append).

## Spacing Rules

- When the Action Items section is created, the plugin adds one blank line before the header and one blank line after the header.
- Between tasks in the section, no extra blank lines are added; each task is placed on the next line.

## Tasks Plugin Integration

If the Tasks plugin is installed and enabled, this plugin uses its API to show the official task creation UI. Specifically, it uses `app.plugins.plugins['obsidian-tasks-plugin'].apiV1.createTaskLineModal()` and receives a single-line Markdown task string (empty when cancelled). If the Tasks plugin isn't available, it falls back to a simple built-in modal.

## Install / Build

1. Ensure you have Node.js and `npm`.
2. Install dependencies: `npm install`.
3. Build: `npm run build`.
4. Copy these files to your vault's `.obsidian/plugins/obsidian-action-items` folder:
   - `manifest.json`
   - `main.js`
   - `versions.json`

Assign a hotkey for the "Capture Action Item" command in Obsidian's settings for the best experience.
