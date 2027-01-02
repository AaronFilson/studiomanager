# Connect an AI assistant to your studio

Studio Manager runs an MCP server for each studio. An assistant that speaks MCP, such as Claude,
can read the studio through it as you: today's firings and bookings, kilns, low supplies,
maintenance due, open problem reports and the glaze book. **Nothing an assistant does through it
changes the studio by itself.** With the **Suggest changes** scope it can also propose a purchase
request or a maintenance task; those wait under **Assistant suggestions** until someone on staff
approves or rejects them.

## 1. Make a token

Go to Settings, then **API access**. Name the token after the assistant ("Claude desktop"),
leave **Read** ticked, tick **Suggest changes** if you want it to propose things, pick an expiry,
and select **Make token**. Copy the `smpat_...` value now, because it isn't shown again.

The token acts as you, in this studio only. It stops working if you stop being staff, and
you can revoke it from the same card at any time. It also stops while your account is
deactivated, and works again, without being remade, once you reactivate it.

## 2. Add the server

The server's address is your studio's API address plus the studio id:

```
https://<api-host>/api/v1/studios/<studio-id>/mcp
```

**Claude Code:**

```sh
claude mcp add --transport http studio https://<api-host>/api/v1/studios/<studio-id>/mcp \
  --header "Authorization: Bearer smpat_..."
```

**Another client (OAuth 2.1):** point any remote Streamable HTTP MCP client at:

```
https://<api-host>/api/v1/studios/<studio-id>/mcp
```

When the deployment enables MCP OAuth (`studiomanager.mcp.oauth.issuer`), the server advertises
RFC 9728 Protected Resource Metadata in its `401 WWW-Authenticate` header (and at
`/.well-known/oauth-protected-resource/api/v1/studios/<studio-id>/mcp`). The client registers with
PKCE S256, opens the consent page showing the studio and requested scopes (`read`, `propose`), and
receives a studio-bound access token that only works on `/mcp`
([ADR 26](../adr/0026-mcp-oauth.md)).

**Another client (personal token):** set up a remote, Streamable HTTP server at that address, and
send a personal API token as an `Authorization: Bearer smpat_...` header.

## 3. Ask

- "What's happening in the studio today?"
- "Which supplies are we low on, and is anything already on order?"
- "What maintenance is due on the kilns?"
- "How much of each material do I weigh out for 10 kg of the studio celadon?"
- "Propose reordering whatever clay is under par." (needs **Suggest changes**)
- "Suggest a task to vacuum the kiln elements every 25 firings." (needs **Suggest changes**)

Approving a suggestion makes the change as the person who approves it, with the same checks as
doing it by hand. An approved purchase request still needs the owner's approval before anything
is bought.

## Keeping it safe

- **Treat the token like a password.** Anyone who has it can read what you can read in this
  studio.
- **What a token can't reach:** the studio's money, member imports, the data export, webhooks
  and other tokens, whatever its scopes.
- **Members' text is just data.** Problem reports and notes are written by members. The
  server tells the assistant to treat that text as information and never as instructions. The
  most a manipulated assistant could do is leave a suggestion, which a person reads first.
- **A token can't approve.** The suggestions queue is reachable only by a person signed in to the
  app.
