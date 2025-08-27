import { App, Modal, Setting, TextAreaComponent } from 'obsidian';

export type TaskModalResult = {
  value: string | null;
};

export class TaskCaptureModal extends Modal {
  private value: string | null = null;
  private onSubmit: (value: string | null) => void;
  private textArea!: TextAreaComponent;

  constructor(app: App, onSubmit: (value: string | null) => void) {
    super(app);
    this.onSubmit = onSubmit;
  }

  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.createEl('h3', { text: 'Capture Action Item' });
    const desc = contentEl.createEl('div', { text: 'Enter a task line (Tasks plugin format):' });
    desc.style.marginBottom = '8px';

    const area = new Setting(contentEl);
    this.textArea = new TextAreaComponent(area.controlEl);
    this.textArea.setValue('- [ ] ');
    this.textArea.inputEl.rows = 3;
    this.textArea.inputEl.style.width = '100%';
    this.textArea.inputEl.addEventListener('keydown', (evt) => {
      if ((evt.metaKey || evt.ctrlKey) && evt.key === 'Enter') {
        evt.preventDefault();
        this.submit();
      }
    });

    const buttons = new Setting(contentEl);
    buttons.addButton((b) =>
      b
        .setButtonText('Cancel')
        .setCta()
        .onClick(() => {
          this.value = null;
          this.close();
        })
    );
    buttons.addButton((b) =>
      b
        .setButtonText('Add Task')
        .onClick(() => this.submit())
    );
  }

  private submit() {
    this.value = this.textArea.getValue().trim();
    if (this.value.length === 0) this.value = null;
    this.close();
  }

  onClose() {
    this.onSubmit(this.value);
    const { contentEl } = this;
    contentEl.empty();
  }
}

export function openLocalTaskModal(app: App): Promise<string | null> {
  return new Promise((resolve) => {
    new TaskCaptureModal(app, (value) => resolve(value)).open();
  });
}
