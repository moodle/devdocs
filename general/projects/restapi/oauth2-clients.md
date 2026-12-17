---
title: OAuth2 Client Endpoints
tags:
  - Project
  - REST
  - OAuth2
---

import { ProjectSummary } from '@site/src';

{/* <!-- cspell:ignore restapi clientdisabled clientnotdisabled clientnotconfidential secretlimitreached invalidscope invalidredirecturi readonlyfield unknownfield notallowed maxlength invalidvalue lastaccessed timecreated timemodified expirytime ispkcerequired isconfidential granttypes redirecturis ownercontext clientidentifier secretid includeinactive incompatibleoptions wwwroot --> */}

<ProjectSummary
    projectName={["restapi", "oauth2-clients"]}
/>

This work specifies REST endpoints for administering clients of Moodle's OAuth2 authorisation server: listing, viewing, creating, updating, disabling and deleting clients, and creating, listing and revoking their secrets. It is specified in [MDL-90652](https://moodle.atlassian.net/browse/MDL-90652) and implemented in [MDL-90653](https://moodle.atlassian.net/browse/MDL-90653). Every operation is a proposal (`x-implementation-status: proposed`).

Explore the endpoint schemas in the **OAuth2 Client Endpoints** section of the sidebar, or [download the OpenAPI specification](/projects/restapi/oauth2-clients/openapi.json).

## Endpoints

All paths are relative to `/api/rest/v2/admin/oauth2/server/clients`, in the `core_admin` component. The specification's paths start at `/admin`, and its two servers supply the prefix: `{wwwroot}/api/rest/v2` for sites with the router configured, and `{wwwroot}/r.php/api/rest/v2` for sites without it. This mirrors `core\router\schema\specification`, which adds `url::routed_path(ROUTE_GROUP_API)` as the server. The OAuth2 authorisation and token URLs, and the `Location` examples, are full URLs on the example site, `https://moodle.example.com`. On a real site the OAuth2 URLs resolve under its wwwroot, with `/r.php/` before `oauth2` on sites where the router is not configured. `core\router\schema\specification` writes them as full URLs for each site, so a site's own generated specification contains its real URLs. OpenAPI flow URLs cannot use server variables, so the example host does not change with `wwwroot`. Consumers of the downloadable specification must either use their site's generated specification, or override both `authorizationUrl` and `tokenUrl`.

`{clientId}` is a client's numeric id, or `identifier:` followed by its 32-character lowercase hexadecimal client identifier. `{secretId}` is a secret's numeric id, and must belong to the client.

| Method and path | Manager method | Manager change | Replaces 5.3 route |
| --- | --- | --- | --- |
| `GET /` | `client_manager::get_clients()` | New | None |
| `GET /{clientId}` | `get_client_by_id()`, or `get_client()` for `identifier:` | None | None |
| `POST /` | `create_client()` | Validation changes | None |
| `PATCH /{clientId}` | `update_client()`, which calls `disable_client()` or `reactivate_client()` for status | Extended | `POST /{client}/disable`, `POST /{client}/reactivate` |
| `DELETE /{clientId}` | `delete_client()` | None | `POST /{client}/delete` |
| `GET /{clientId}/secrets` | `get_secrets()` | None; the route maps records | None: extends `GET /{client}/secrets` in place |
| `POST /{clientId}/secrets` | `create_secret()` | Changed: returns id and expiry | `POST /{client}/secrets/create` |
| `GET /{clientId}/secrets/{secretId}` | New client-scoped lookup | New | None |
| `DELETE /{clientId}/secrets/{secretId}` | `revoke_secret()` | Changed: checks the owning client | `POST /api/rest/v2/admin/oauth2/server/secrets/revoke` |

### Authorisation

- `GET` operations require the `core_admin:config:read` scope.
- `POST`, `PATCH` and `DELETE` operations require the `core_admin:config:write` scope.
- Every operation also requires `moodle/site:manageoauth2clients` in the system context. Without it, the request returns `403`.

Each 5.3 route required both `core_admin:config:read` and `core_admin:config:write`, including the read-only `GET /{client}/secrets`.

## Deprecated 5.3 routes

| Deprecated 5.3 route | Manager method it calls | Replacement |
| --- | --- | --- |
| `POST /{client}/disable` | `disable_client()` | `PATCH /{clientId}` with `{"status": "disabled"}`, which calls `update_client()` and then `disable_client()` |
| `POST /{client}/reactivate` | `reactivate_client()` | `PATCH /{clientId}` with `{"status": "active"}`, which calls `update_client()` and then `reactivate_client()` |
| `POST /{client}/delete` | `delete_client()` | `DELETE /{clientId}`, which calls `delete_client()` |
| `POST /{client}/secrets/create` | `create_secret()` | `POST /{clientId}/secrets`, which calls `create_secret()` |
| `POST /api/rest/v2/admin/oauth2/server/secrets/revoke` | `revoke_secret()` | `DELETE /{clientId}/secrets/{secretId}`, which calls `revoke_secret()` |

`GET /{client}/secrets` is not deprecated or replaced. This proposal extends it in place and keeps its response a superset of the 5.3 response, so that existing callers keep working. This is the proposal's own compatibility approach, not something section 16 of the style guide prescribes: section 16 covers migrating legacy RPC functions, not changes to existing v2 routes. How the guide should cover this is an open AE-212 question. The response changes as follows:

- The response is `{items, pagination, secrets}`. `items` and `pagination` are the new contract, and `page` and `pageSize` apply only to them.
- `secrets` is the 5.3 shape: an object keyed by secret id, with the 5.3 field names and Unix timestamps. It is always the full, unpaged list, filtered by the inactive flag. It is deprecated.
- The query parameter is `includeInactive`. The 5.3 name, `includeinactive`, is kept as a deprecated alias. Sending both with different values returns `422` with `incompatibleoptions`.

`secrets` and `includeinactive` are removed in the next major version.

The one change that is not a superset is that `secrets` no longer includes each secret's `secret` hash. That is a security fix, and ships separately, to 5.3 stable as well.

See [List client secrets](./oauth2-clients/openapi/list-client-secrets.api.mdx) for the full contract.

## Behaviour

- Clients are always owned by the system context. Clients owned by individual users are deferred.
- Disabling a client has two separate effects:
  - Tokens: its access tokens, refresh tokens and authorisation codes are revoked permanently. Reactivating the client does not restore them, so users must authorise it again.
  - Secrets: its secrets are not revoked. They are kept, but cannot be used while the client is disabled. They work again after reactivation, as long as they have not expired.
- A client must be disabled before it can be deleted. Deleting it also deletes its redirect URIs, secrets, tokens, authorisation codes and user scope approvals.
- Secrets last one year. A client can hold at most two active secrets, which is enough to rotate them. The plain-text secret is only returned when it is created.
- A disabled client cannot be issued a secret. The request returns `409` with code `clientdisabled`.
- Creating a secret queues a notice to every user with `moodle/site:manageoauth2clients`, including site administrators.
- Revoking a secret does not revoke the tokens obtained with it.
- `PATCH` and `DELETE` on a client accept `If-Match`, compared using strong comparison. Checking it and applying the write happen under the client's lock, so no other change to the client, including an update to `lastAccessedAt`, can land in between. For a status change, the guarded step includes revoking the client's access tokens, refresh tokens and authorisation codes. A tag that does not match an existing client's current ETag returns `412`. A request that changes nothing may leave the ETag unchanged, and a request that finds the client already deleted returns `404`.
- The client's `ETag` is a strong entity-tag covering the complete client representation, including `modifiedAt` and `lastAccessedAt`, as section 15.1 of the style guide requires for `If-Match`. It is derived from the serialised representation, not from `timemodified`, which has one-second resolution, so two different edits in the same second produce different tags. Issuing an access token updates `lastAccessedAt`, so it can make a previously read ETag stale even when no editable property has changed.
- `PATCH` and `DELETE` on a client, and creating a secret, take a per-client lock. If it cannot be taken within a few seconds, the request returns `503` with code `resourcebusy` and a `Retry-After` header, and nothing is changed.
- A timeout updating `lastAccessedAt` does not cause token issuance to return `503`. The token repository takes the same lock only for its best-effort update of `lastAccessedAt`. If that lock times out, the update is skipped and the token is issued normally, so `lastAccessedAt` can lag behind the most recent token issue.
