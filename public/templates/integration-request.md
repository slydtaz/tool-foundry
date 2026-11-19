# Tool Foundry — Integration Request Template

For requests like "connect this service to that agent inside this app",
define the following before coding:

```
Source app / API
      ↓ events or API calls
Integration / MCP / plugin
      ↓ validated data
Target agent / application
      ↓ observable result
User workflow

Auth → scopes → tests → rollback
```

## Required fields

1. **Source app / API** — where events or API calls originate
2. **Target agent / application** — where the integration lands
3. **Events / API calls** — what triggers the integration
4. **Auth** — authentication method and scopes
5. **Data flow** — how data moves between source and target
6. **Failure behavior** — what happens on error, timeout, or partial failure
7. **End-to-end tests** — how to verify the integration works
8. **Rollback** — how to undo the integration if needed

## Authorization

Public npm publishing, GitHub releases, OAuth scopes, paid services and
production changes require the relevant user authorization. The agent should
continue independent work while waiting.
