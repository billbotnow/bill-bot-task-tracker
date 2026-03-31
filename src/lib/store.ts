import { Task, TaskStore, Agent } from './types';
import fs from 'fs';
import path from 'path';

const DATA_PATH = path.join(process.cwd(), 'data', 'tasks.json');

export function getStore(): TaskStore {
  try {
    const data = fs.readFileSync(DATA_PATH, 'utf-8');
    return JSON.parse(data);
  } catch {
    return {
      tasks: [],
      agents: [],
      lastUpdated: new Date().toISOString(),
      version: 1
    };
  }
}

export function saveStore(store: TaskStore): void {
  store.lastUpdated = new Date().toISOString();
  store.version += 1;
  fs.writeFileSync(DATA_PATH, JSON.stringify(store, null, 2));
}

export function getTasks(): Task[] {
  return getStore().tasks;
}

export function getTask(id: string): Task | undefined {
  return getStore().tasks.find(t => t.id === id);
}

export function createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Task {
  const store = getStore();
  const newTask: Task = {
    ...task,
    id: `task-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  store.tasks.push(newTask);
  saveStore(store);
  return newTask;
}

export function updateTask(id: string, updates: Partial<Task>): Task | null {
  const store = getStore();
  const index = store.tasks.findIndex(t => t.id === id);
  if (index === -1) return null;
  
  store.tasks[index] = {
    ...store.tasks[index],
    ...updates,
    updatedAt: new Date().toISOString()
  };
  saveStore(store);
  return store.tasks[index];
}

export function deleteTask(id: string): boolean {
  const store = getStore();
  const index = store.tasks.findIndex(t => t.id === id);
  if (index === -1) return false;
  
  store.tasks.splice(index, 1);
  saveStore(store);
  return true;
}

export function getAgents(): Agent[] {
  return getStore().agents;
}

export function updateAgent(id: string, updates: Partial<Agent>): Agent | null {
  const store = getStore();
  const index = store.agents.findIndex(a => a.id === id);
  if (index === -1) return null;
  
  store.agents[index] = {
    ...store.agents[index],
    ...updates,
    lastActive: new Date().toISOString()
  };
  saveStore(store);
  return store.agents[index];
}
