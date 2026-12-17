---
"grafserv": patch
---

Mask errors that occur while starting an HTTP or WebSocket operation, delivering
its results, or closing an HTTP result iterator. Error formatting also supports
frozen and shared payloads. The Node WebSocket adaptor logs unexpected message
handler errors and sends a generic close reason to the client.
