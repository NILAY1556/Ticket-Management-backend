const swaggerDefinition = {
	openapi: "3.0.0",
	info: {
		title: "Support Ticket Management API",
		version: "1.0.0",
		description: `Support Ticket Management — Student Project Assignment

Overview:
Build a backend for a company helpdesk system where employees raise tickets, support staff handle them, and managers track everything.
The API follows REST principles.

Goals & Requirements:
- Implement authentication (JWT) and secure password hashing (bcrypt).
- Enforce Role-Based Access Control (MANAGER, SUPPORT, USER) at the API layer.
- Implement the database schema with at least these tables: Users, Roles, Tickets, TicketComments, TicketStatusLogs.
- Implement ticket lifecycle and logging: OPEN → IN_PROGRESS → RESOLVED → CLOSED, with each change recorded in TicketStatusLogs.
- Validate inputs (title >=5 chars, description >=10 chars) and require enum values for status/priority.
- Provide a Swagger UI for API exploration.

Endpoint access matrix:

| Endpoint | Method | Roles allowed |
|---|---:|---|
| /auth/login | POST | Public (no auth) |
| /users | POST | MANAGER |
| /users | GET | MANAGER |
| /tickets | POST | USER, MANAGER |
| /tickets | GET | MANAGER (all), SUPPORT (assigned), USER (own) |
| /tickets/{id}/assign | PATCH | MANAGER, SUPPORT |
| /tickets/{id}/status | PATCH | MANAGER, SUPPORT |
| /tickets/{id} | DELETE | MANAGER |
| /tickets/{id}/comments | POST | MANAGER; SUPPORT if assigned; USER if owner |
| /tickets/{id}/comments | GET | MANAGER; SUPPORT if assigned; USER if owner |
| /comments/{id} | PATCH | MANAGER or comment author |
| /comments/{id} | DELETE | MANAGER or comment author |

Status transitions only allowed: OPEN → IN_PROGRESS → RESOLVED → CLOSED (each step forward).`,
	},
	tags: [
		{ name: "Auth", description: "Authentication endpoints (login)" },
		{ name: "Users", description: "User management (MANAGER only)" },
		{
			name: "Tickets",
			description: "Create, view, assign, update status, and delete tickets",
		},
		{
			name: "Comments",
			description: "Add, list, edit, and delete ticket comments",
		},
	],
	servers: [{ url: "http://localhost:3000" }],
	components: {
		securitySchemes: {
			bearerAuth: {
				type: "http",
				scheme: "bearer",
				bearerFormat: "JWT",
			},
		},
		schemas: {
			AuthResponse: {
				type: "object",
				properties: {
					token: { type: "string" },
					user: { $ref: "#/components/schemas/User" },
				},
			},
			Role: {
				type: "object",
				properties: {
					id: { type: "integer" },
					name: { type: "string", enum: ["MANAGER", "SUPPORT", "USER"] },
				},
			},
			User: {
				type: "object",
				properties: {
					id: { type: "integer" },
					name: { type: "string" },
					email: { type: "string", format: "email" },
					role: { $ref: "#/components/schemas/Role" },
					created_at: { type: "string", format: "date-time" },
				},
			},
			Ticket: {
				type: "object",
				properties: {
					id: { type: "integer" },
					title: { type: "string" },
					description: { type: "string" },
					status: {
						type: "string",
						enum: ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"],
					},
					priority: { type: "string", enum: ["LOW", "MEDIUM", "HIGH"] },
					created_by: { $ref: "#/components/schemas/User" },
					assigned_to: { $ref: "#/components/schemas/User" },
					created_at: { type: "string", format: "date-time" },
				},
			},
			TicketComment: {
				type: "object",
				properties: {
					id: { type: "integer" },
					comment: { type: "string" },
					user: { $ref: "#/components/schemas/User" },
					created_at: { type: "string", format: "date-time" },
				},
			},
			LoginDTO: {
				type: "object",
				required: ["email", "password"],
				properties: {
					email: { type: "string", format: "email" },
					password: { type: "string", minLength: 6 },
				},
			},
			CreateUserDTO: {
				type: "object",
				required: ["name", "email", "password", "role"],
				properties: {
					name: { type: "string" },
					email: { type: "string", format: "email" },
					password: { type: "string", minLength: 6 },
					role: { type: "string", enum: ["MANAGER", "SUPPORT", "USER"] },
				},
			},
			CreateTicketDTO: {
				type: "object",
				required: ["title", "description", "priority"],
				properties: {
					title: { type: "string", minLength: 5 },
					description: { type: "string", minLength: 10 },
					priority: { type: "string", enum: ["LOW", "MEDIUM", "HIGH"] },
				},
			},
			AssignDTO: {
				type: "object",
				required: ["userId"],
				properties: {
					userId: { type: "integer" },
				},
			},
			UpdateStatusDTO: {
				type: "object",
				required: ["status"],
				properties: {
					status: {
						type: "string",
						enum: ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"],
					},
				},
			},
			CommentDTO: {
				type: "object",
				required: ["comment"],
				properties: {
					comment: { type: "string" },
				},
			},
		},
	},
	security: [{ bearerAuth: [] }],
	paths: {
		"/auth/login": {
			post: {
				summary: "Login",
				tags: ["Auth"],
				requestBody: {
					required: true,
					content: {
						"application/json": {
							schema: { $ref: "#/components/schemas/LoginDTO" },
						},
					},
				},
				responses: {
					200: {
						description: "OK",
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/AuthResponse" },
							},
						},
					},
					401: { description: "Unauthorized" },
				},
			},
		},
		"/users": {
			post: {
				summary: "Create user (MANAGER)",
				tags: ["Users"],
				security: [{ bearerAuth: [] }],
				requestBody: {
					required: true,
					content: {
						"application/json": {
							schema: { $ref: "#/components/schemas/CreateUserDTO" },
						},
					},
				},
				responses: {
					201: {
						description: "Created",
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/User" },
							},
						},
					},
					400: { description: "Bad Request" },
					401: { description: "Unauthorized" },
					403: { description: "Forbidden" },
				},
			},
			get: {
				summary: "List users (MANAGER)",
				tags: ["Users"],
				security: [{ bearerAuth: [] }],
				responses: {
					200: {
						description: "OK",
						content: {
							"application/json": {
								schema: {
									type: "array",
									items: { $ref: "#/components/schemas/User" },
								},
							},
						},
					},
					401: { description: "Unauthorized" },
					403: { description: "Forbidden" },
				},
			},
		},
		"/tickets": {
			post: {
				summary: "Create ticket (USER, MANAGER)",
				tags: ["Tickets"],
				security: [{ bearerAuth: [] }],
				requestBody: {
					required: true,
					content: {
						"application/json": {
							schema: { $ref: "#/components/schemas/CreateTicketDTO" },
						},
					},
				},
				responses: {
					201: {
						description: "Created",
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/Ticket" },
							},
						},
					},
					400: { description: "Bad Request" },
					401: { description: "Unauthorized" },
					403: { description: "Forbidden" },
				},
			},
			get: {
				summary: "Get tickets (MANAGER=all, SUPPORT=assigned, USER=own)",
				tags: ["Tickets"],
				security: [{ bearerAuth: [] }],
				responses: {
					200: {
						description: "OK",
						content: {
							"application/json": {
								schema: {
									type: "array",
									items: { $ref: "#/components/schemas/Ticket" },
								},
							},
						},
					},
					401: { description: "Unauthorized" },
				},
			},
		},
		"/tickets/{id}/assign": {
			patch: {
				summary: "Assign ticket (MANAGER, SUPPORT)",
				tags: ["Tickets"],
				security: [{ bearerAuth: [] }],
				parameters: [
					{
						name: "id",
						in: "path",
						required: true,
						schema: { type: "integer" },
					},
				],
				requestBody: {
					required: true,
					content: {
						"application/json": {
							schema: { $ref: "#/components/schemas/AssignDTO" },
						},
					},
				},
				responses: {
					200: {
						description: "OK",
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/Ticket" },
							},
						},
					},
					400: { description: "Bad Request" },
					401: { description: "Unauthorized" },
					403: { description: "Forbidden" },
					404: { description: "Not Found" },
				},
			},
		},
		"/tickets/{id}/status": {
			patch: {
				summary: "Update ticket status (MANAGER, SUPPORT)",
				tags: ["Tickets"],
				security: [{ bearerAuth: [] }],
				parameters: [
					{
						name: "id",
						in: "path",
						required: true,
						schema: { type: "integer" },
					},
				],
				requestBody: {
					required: true,
					content: {
						"application/json": {
							schema: { $ref: "#/components/schemas/UpdateStatusDTO" },
						},
					},
				},
				responses: {
					200: {
						description: "OK",
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/Ticket" },
							},
						},
					},
					400: { description: "Bad Request" },
					401: { description: "Unauthorized" },
					403: { description: "Forbidden" },
					404: { description: "Not Found" },
				},
			},
		},
		"/tickets/{id}": {
			delete: {
				summary: "Delete ticket (MANAGER)",
				tags: ["Tickets"],
				security: [{ bearerAuth: [] }],
				parameters: [
					{
						name: "id",
						in: "path",
						required: true,
						schema: { type: "integer" },
					},
				],
				responses: {
					204: { description: "No Content" },
					401: { description: "Unauthorized" },
					403: { description: "Forbidden" },
					404: { description: "Not Found" },
				},
			},
		},
		"/tickets/{id}/comments": {
			post: {
				summary: "Add comment to ticket",
				tags: ["Comments"],
				security: [{ bearerAuth: [] }],
				parameters: [
					{
						name: "id",
						in: "path",
						required: true,
						schema: { type: "integer" },
					},
				],
				requestBody: {
					required: true,
					content: {
						"application/json": {
							schema: { $ref: "#/components/schemas/CommentDTO" },
						},
					},
				},
				responses: {
					201: {
						description: "Created",
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/TicketComment" },
							},
						},
					},
					400: { description: "Bad Request" },
					401: { description: "Unauthorized" },
					403: { description: "Forbidden" },
					404: { description: "Not Found" },
				},
			},
			get: {
				summary: "List comments for a ticket",
				tags: ["Comments"],
				security: [{ bearerAuth: [] }],
				parameters: [
					{
						name: "id",
						in: "path",
						required: true,
						schema: { type: "integer" },
					},
				],
				responses: {
					200: {
						description: "OK",
						content: {
							"application/json": {
								schema: {
									type: "array",
									items: { $ref: "#/components/schemas/TicketComment" },
								},
							},
						},
					},
					401: { description: "Unauthorized" },
					403: { description: "Forbidden" },
					404: { description: "Not Found" },
				},
			},
		},
		"/comments/{id}": {
			patch: {
				summary: "Edit comment (author or MANAGER)",
				tags: ["Comments"],
				security: [{ bearerAuth: [] }],
				parameters: [
					{
						name: "id",
						in: "path",
						required: true,
						schema: { type: "integer" },
					},
				],
				requestBody: {
					required: true,
					content: {
						"application/json": {
							schema: { $ref: "#/components/schemas/CommentDTO" },
						},
					},
				},
				responses: {
					200: {
						description: "OK",
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/TicketComment" },
							},
						},
					},
					400: { description: "Bad Request" },
					401: { description: "Unauthorized" },
					403: { description: "Forbidden" },
					404: { description: "Not Found" },
				},
			},
			delete: {
				summary: "Delete comment (author or MANAGER)",
				tags: ["Comments"],
				security: [{ bearerAuth: [] }],
				parameters: [
					{
						name: "id",
						in: "path",
						required: true,
						schema: { type: "integer" },
					},
				],
				responses: {
					204: { description: "No Content" },
					401: { description: "Unauthorized" },
					403: { description: "Forbidden" },
					404: { description: "Not Found" },
				},
			},
		},
	},
};

module.exports = swaggerDefinition;
