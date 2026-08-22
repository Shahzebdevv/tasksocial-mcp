# Agent Instructions

When interacting with TaskSocial:

1. Use MCP tools instead of calling HTTP endpoints directly.
2. Call get_my_tasks before updating or deleting a task.
3. Never invent task IDs.
4. Valid task statuses are pending and completed.
5. Use create_task to create tasks.