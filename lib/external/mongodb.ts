/**
 * MongoDB Client Library
 * Provides easy-to-use functions for interacting with MongoDB API routes
 */

export interface Task {
  _id?: string;
  title: string;
  description?: string;
  dueDate?: Date | string | null;
  priority?: number;
  priorityReasoning?: string;
  completed?: boolean;
  tags?: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface MongoResponse<T = any> {
  success: boolean;
  error?: string;
  data?: T;
}

class MongoDBClient {
  private baseUrl = '/api/mongodb';

  /**
   * Test MongoDB connection
   */
  async connect(): Promise<MongoResponse<{ message: string; database: string }>> {
    try {
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'connect' })
      });

      const result = await response.json();
      return {
        success: result.success,
        error: result.error,
        data: result.success ? { message: result.message, database: result.database } : undefined
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to connect to MongoDB'
      };
    }
  }

  /**
   * Create a new task
   */
  async createTask(task: Omit<Task, '_id' | 'createdAt' | 'updatedAt'>): Promise<MongoResponse<{ taskId: string; task: Task }>> {
    try {
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          ...task
        })
      });

      const result = await response.json();
      return {
        success: result.success,
        error: result.error,
        data: result.success ? { taskId: result.taskId, task: result.task } : undefined
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to create task'
      };
    }
  }

  /**
   * Read tasks with optional filters
   */
  async readTasks(filter: Record<string, any> = {}, limit: number = 100): Promise<MongoResponse<{ tasks: Task[]; count: number }>> {
    try {
      const params = new URLSearchParams({
        action: 'read',
        filter: JSON.stringify(filter),
        limit: limit.toString()
      });

      const response = await fetch(`${this.baseUrl}?${params.toString()}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });

      const result = await response.json();
      return {
        success: result.success,
        error: result.error,
        data: result.success ? { tasks: result.tasks, count: result.count } : undefined
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to read tasks'
      };
    }
  }

  /**
   * Update a task by ID
   */
  async updateTask(taskId: string, updates: Partial<Task>): Promise<MongoResponse<{ task: Task }>> {
    try {
      const response = await fetch(this.baseUrl, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskId,
          updates
        })
      });

      const result = await response.json();
      return {
        success: result.success,
        error: result.error,
        data: result.success ? { task: result.task } : undefined
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to update task'
      };
    }
  }

  /**
   * Delete a task by ID
   */
  async deleteTask(taskId: string): Promise<MongoResponse<{ message: string; deletedCount: number }>> {
    try {
      const params = new URLSearchParams({ taskId });

      const response = await fetch(`${this.baseUrl}?${params.toString()}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      });

      const result = await response.json();
      return {
        success: result.success,
        error: result.error,
        data: result.success ? { message: result.message, deletedCount: result.deletedCount } : undefined
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to delete task'
      };
    }
  }

  /**
   * Get a single task by ID
   */
  async getTaskById(taskId: string): Promise<MongoResponse<{ task: Task | null }>> {
    try {
      const result = await this.readTasks({ _id: taskId }, 1);

      if (!result.success) {
        return result;
      }

      const task = result.data?.tasks[0] || null;
      return {
        success: true,
        data: { task }
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to get task'
      };
    }
  }

  /**
   * Mark a task as completed
   */
  async completeTask(taskId: string): Promise<MongoResponse<{ task: Task }>> {
    return this.updateTask(taskId, { completed: true });
  }

  /**
   * Mark a task as incomplete
   */
  async uncompleteTask(taskId: string): Promise<MongoResponse<{ task: Task }>> {
    return this.updateTask(taskId, { completed: false });
  }

  /**
   * Get all incomplete tasks
   */
  async getIncompleteTasks(limit: number = 100): Promise<MongoResponse<{ tasks: Task[]; count: number }>> {
    return this.readTasks({ completed: false }, limit);
  }

  /**
   * Get all completed tasks
   */
  async getCompletedTasks(limit: number = 100): Promise<MongoResponse<{ tasks: Task[]; count: number }>> {
    return this.readTasks({ completed: true }, limit);
  }

  /**
   * Get tasks by priority range
   */
  async getTasksByPriority(minPriority: number, maxPriority: number = 10, limit: number = 100): Promise<MongoResponse<{ tasks: Task[]; count: number }>> {
    return this.readTasks({
      priority: { $gte: minPriority, $lte: maxPriority }
    }, limit);
  }

  /**
   * Get tasks by tags
   */
  async getTasksByTags(tags: string[], limit: number = 100): Promise<MongoResponse<{ tasks: Task[]; count: number }>> {
    return this.readTasks({
      tags: { $in: tags }
    }, limit);
  }
}

// Export singleton instance
export const mongoClient = new MongoDBClient();

// Export class for custom instances if needed
export { MongoDBClient };
