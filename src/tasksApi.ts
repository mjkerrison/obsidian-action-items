import type { App } from 'obsidian';

export interface TasksApiV1 {
  createTaskLineModal(): Promise<string>;
  editTaskLineModal(taskLine: string): Promise<string>;
  executeToggleTaskDoneCommand: (line: string, path: string) => string;
}

export function getTasksApiV1(app: App): TasksApiV1 | null {
  const anyApp = app as unknown as {
    plugins?: {
      plugins?: Record<string, any>;
    };
  };
  const p = anyApp?.plugins?.plugins?.['obsidian-tasks-plugin'];
  const api = p?.apiV1;
  if (api && typeof api.createTaskLineModal === 'function') return api as TasksApiV1;
  return null;
}

