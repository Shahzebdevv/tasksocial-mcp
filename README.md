# TaskSocial MCP Server

Minimal MCP server for the TaskSocial agent experiment.

## Tools
- `get_my_tasks` → `GET /api/v1/tasks/my-tasks`
- `update_task` → `PUT /api/v1/tasks/{id}`
- `create_task` → `POST /api/v1/tasks/create`

## Documentation

- API documentation: `docs/API.md`
- Agent behavior guide: `docs/AGENT_GUIDE.md`

## Setup
```bash
npm install
cp .env.example .env
```

Put the authenticated `cookieAuth` cookie value in `TASKSOCIAL_COOKIE`. Never commit `.env`.

Run:
```bash
npm run dev
```

Test with MCP Inspector:
```bash
npm run inspect
```
