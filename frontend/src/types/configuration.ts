export interface Configuration {
  _id: string;
  name: string;
  description?: string;
  projectId: string;
  version: number;
  isLocked: boolean;
  isArchived: boolean;
  isBase: boolean;
  inputs: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}