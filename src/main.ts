import { App, Editor, MarkdownView, Plugin, PluginSettingTab, Setting, TFile, Notice } from 'obsidian';
import { openLocalTaskModal } from './modal';
import { appendTaskUnderHeading, ensureActionItemsHeading, generateBlockId, normalizeTaskLine } from './utils';
import { getTasksApiV1 } from './tasksApi';

interface ActionItemsSettings {
  headingText: string;
  linkPrefixSpace: boolean;
  prependNewTasks: boolean;
}

const DEFAULT_SETTINGS: ActionItemsSettings = {
  headingText: 'Action Items',
  linkPrefixSpace: true,
  prependNewTasks: false,
};

export default class ActionItemsPlugin extends Plugin {
  settings: ActionItemsSettings = DEFAULT_SETTINGS;

  async onload() {
    await this.loadSettings();

    this.addCommand({
      id: 'capture-action-item',
      name: 'Capture Action Item',
      editorCallback: (editor: Editor, view: MarkdownView) => this.captureActionItem(editor, view),
    });

    this.addSettingTab(new ActionItemsSettingsTab(this.app, this));
  }

  onunload() {}

  private async captureActionItem(editor: Editor, view: MarkdownView) {
    const file = view.file;
    if (!file || !(file instanceof TFile)) return;

    const originalCursor = editor.getCursor();

    try {
      // Prefer Tasks plugin modal if present
      const tasksApi = getTasksApiV1(this.app);
      let value: string | null = null;
      if (tasksApi) {
        const res = await tasksApi.createTaskLineModal();
        value = res && res.trim().length > 0 ? res : null;
      } else {
        value = await openLocalTaskModal(this.app);
      }

      if (!value) return; // cancelled

      const id = generateBlockId();
      const link = `[[#^${id}]]`;
      let taskLine = normalizeTaskLine(value);
      if (!taskLine.endsWith(`^${id}`)) {
        taskLine = taskLine.replace(/\s*\^\w+$/, '').trimEnd() + ` ^${id}`;
      }

      // Insert inline block link at the original cursor position
      const insertText = `${this.settings.linkPrefixSpace ? ' ' : ''}${link}`;
      editor.replaceRange(insertText, originalCursor);
      // Place cursor just after the inserted link
      const newCursor = {
        line: originalCursor.line,
        ch: originalCursor.ch + insertText.length,
      };
      editor.setCursor(newCursor);

      // Ensure heading exists at top
      const headingLine = ensureActionItemsHeading(editor, this.settings.headingText);

      // Insert the task under the heading per setting
      appendTaskUnderHeading(editor, headingLine, taskLine, { prepend: this.settings.prependNewTasks });
    } catch (e) {
      console.error(e);
      new Notice('Failed to capture action item. See console for details.');
    }
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }
}

class ActionItemsSettingsTab extends PluginSettingTab {
  plugin: ActionItemsPlugin;

  constructor(app: App, plugin: ActionItemsPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    containerEl.createEl('h2', { text: 'Action Items: Settings' });

    new Setting(containerEl)
      .setName('Section heading')
      .setDesc('Heading text for the collection section (H1).')
      .addText((text) =>
        text
          .setPlaceholder('Action Items')
          .setValue(this.plugin.settings.headingText)
          .onChange(async (value) => {
            this.plugin.settings.headingText = value.trim() || 'Action Items';
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName('Space before link')
      .setDesc('Insert a leading space before the inline block link.')
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.linkPrefixSpace)
          .onChange(async (value) => {
            this.plugin.settings.linkPrefixSpace = value;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName('Prepend new tasks')
      .setDesc('Insert new tasks at the top of the Action Items section instead of the bottom.')
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.prependNewTasks)
          .onChange(async (value) => {
            this.plugin.settings.prependNewTasks = value;
            await this.plugin.saveSettings();
          })
      );
  }
}
