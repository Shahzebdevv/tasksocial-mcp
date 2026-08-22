import "dotenv/config";

import { McpServer } from "@modelcontextprotocol/server";

import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";

import * as z from "zod/v4";

const BASE_URL =
  process.env.TASKSOCIAL_BASE_URL ??
  "https://tasksocial-production.up.railway.app";

const COOKIE = process.env.TASKSOCIAL_COOKIE;

function getHeaders(): HeadersInit {
  if (!COOKIE) {
    throw new Error("Missing TASKSOCIAL_COOKIE.");
  }

  return {
    Cookie: `tokenName=${COOKIE}`,
    Accept: "application/json",
  };
}

async function request(
  path: string,
  options: RequestInit = {}
) {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,

    headers: {
      ...getHeaders(),
      ...(options.headers ?? {}),
    },
  });

  const text = await response.text();

  let data: unknown = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  return {
    ok: response.ok,
    status: response.status,
    data,
  };
}

function successResult(response: {
  ok: boolean;
  status: number;
  data: unknown;
}) {
  return {
    content: [
      {
        type: "text" as const,

        text: JSON.stringify(
          {
            status: response.status,
            data: response.data,
          },
          null,
          2
        ),
      },
    ],

    isError: !response.ok,
  };
}

function errorResult(error: unknown) {
  return {
    content: [
      {
        type: "text" as const,

        text:
          error instanceof Error
            ? error.message
            : String(error),
      },
    ],

    isError: true,
  };
}

const server = new McpServer({
  name: "tasksocial-mcp",
  version: "0.3.0",
});


//  GET MY TASKS

server.registerTool(
  "get_my_tasks",

  {
    title: "Get My Tasks",

    description:
      "Retrieve all tasks belonging to the authenticated TaskSocial user. Use this to view tasks or identify the exact task ID before updating or deleting it. Maps to GET /api/v1/tasks/my-tasks.",

    inputSchema: {},
  },

  async () => {
    try {
      return successResult(
        await request("/api/v1/tasks/my-tasks")
      );
    } catch (error) {
      return errorResult(error);
    }
  }
);

//  GET SHARED TASK FEED


server.registerTool(
  "get_shared_task_feed",

  {
    title: "Get Shared Task Feed",

    description:
      "Retrieve tasks from the TaskSocial shared task feed. Maps to GET /api/v1/tasks/feed.",

    inputSchema: {},
  },

  async () => {
    try {
      return successResult(
        await request("/api/v1/tasks/feed")
      );
    } catch (error) {
      return errorResult(error);
    }
  }
);


//  CREATE TASK


server.registerTool(
  "create_task",

  {
    title: "Create Task",

    description:
      "Create a new task for the authenticated TaskSocial user. Maps to POST /api/v1/tasks/create.",

    inputSchema: {
      title: z.string().min(1).describe("Title of the task"),

      description: z
        .string()
        .optional()
        .describe("Optional task description"),

      status: z
        .string()
        .optional()
        .describe("Optional task status"),
    },
  },

  async ({ title, description, status }) => {
    const body = Object.fromEntries(
      Object.entries({
        title,
        description,
        status,
      }).filter(([, value]) => value !== undefined)
    );

    try {
      return successResult(
        await request("/api/v1/tasks/create", {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify(body),
        })
      );
    } catch (error) {
      return errorResult(error);
    }
  }
);


// UPDATE TASK

server.registerTool(
  "update_task",

  {
    title: "Update Task",

    description:
      "Update an existing TaskSocial task. The exact task ID is required. You may update the title, description, or status. Maps to PUT /api/v1/tasks/{id}.",

    inputSchema: {
      id: z.string().min(1).describe("The exact task ID"),

      title: z
        .string()
        .min(1)
        .optional()
        .describe("New task title"),

      description: z
        .string()
        .min(1)
        .optional()
        .describe("New task description"),

      status: z
        .string()
        .min(1)
        .optional()
        .describe("New task status"),
    },
  },

  async ({ id, title, description, status }) => {
    if (
      title === undefined &&
      description === undefined &&
      status === undefined
    ) {
      return errorResult(
        new Error(
          "Provide at least one field: title, description, or status."
        )
      );
    }

    const body = Object.fromEntries(
      Object.entries({
        title,
        description,
        status,
      }).filter(([, value]) => value !== undefined)
    );

    try {
      return successResult(
        await request(
          `/api/v1/tasks/${encodeURIComponent(id)}`,
          {
            method: "PUT",

            headers: {
              "Content-Type": "application/json",
            },

            body: JSON.stringify(body),
          }
        )
      );
    } catch (error) {
      return errorResult(error);
    }
  }
);


//  DELETE TASK

server.registerTool(
  "delete_task",

  {
    title: "Delete Task",

    description:
      "Delete a TaskSocial task owned by the authenticated user. The exact task ID is required. If the ID is unknown, use get_my_tasks first to identify it. Maps to DELETE /api/v1/tasks/{id}.",

    inputSchema: {
      id: z
        .string()
        .min(1)
        .describe("The exact task ID to delete"),
    },
  },

  async ({ id }) => {
    try {
      return successResult(
        await request(
          `/api/v1/tasks/${encodeURIComponent(id)}`,
          {
            method: "DELETE",
          }
        )
      );
    } catch (error) {
      return errorResult(error);
    }
  }
);

async function main() {
  const transport = new StdioServerTransport();

  await server.connect(transport);

  console.error("TaskSocial MCP server running on stdio");
}

main().catch((error) => {
  console.error("Fatal MCP server error:", error);

  process.exit(1);
});