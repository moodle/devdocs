---
title: OAuth2 Client Endpoints
tags:
  - Project
  - REST
  - OAuth2
---

import { ProjectSummary } from '@site/src';

{/* <!-- cspell:ignore restapi clientdisabled lastaccessed locktimeout secretid includeinactive wwwroot --> */}

<ProjectSummary
    projectName={["restapi", "oauth2-clients"]}
/>

This work specifies REST endpoints for administering clients of Moodle's OAuth2 authorisation server: listing, viewing, creating, updating, disabling and deleting clients, and creating, listing and revoking their secrets. It is specified in [MDL-90652](https://moodle.atlassian.net/browse/MDL-90652). Every operation is a proposal (`x-implementation-status: proposed`).

Explore the endpoint schemas in the **OAuth2 Client Endpoints** section of the sidebar, or [download the OpenAPI specification](/projects/restapi/oauth2-clients/openapi.json).

## Endpoints

All paths are relative to `/api/rest/v2/admin/oauth2/server/clients`, in the `core_admin` component. The specification's paths start at `/admin`, and its two servers supply the prefix: `{wwwroot}/api/rest/v2` for sites with the router configured, and `{wwwroot}/r.php/api/rest/v2` for sites without it. This mirrors `core\router\schema\specification`, which adds `url::routed_path(ROUTE_GROUP_API)` as the server. The OAuth2 authorisation and token URLs, and the `Location` examples, are full URLs on the example site, `https://moodle.example.com`. On a real site the OAuth2 URLs resolve under its wwwroot, with `/r.php/` before `oauth2` on sites where the router is not configured. `core\router\schema\specification` writes them as full URLs for each site, so a site's own generated specification contains its real URLs. OpenAPI flow URLs cannot use server variables, so the example host does not change with `wwwroot`. Consumers of the downloadable specification must either use their site's generated specification, or override both `authorizationUrl` and `tokenUrl`.

`{clientId}` is a client's numeric id, or `identifier:` followed by its 32-character lowercase hexadecimal client identifier. `{secretId}` is a secret's numeric id, and must belong to the client.

### Authorisation

- `GET` operations require the `core_admin:config:read` scope.
- `POST`, `PATCH` and `DELETE` operations require the `core_admin:config:write` scope.
- Every operation also requires `moodle/site:manageoauth2clients` in the system context. Without it, the request returns `403`.

Each 5.3 route required both `core_admin:config:read` and `core_admin:config:write`, including the read-only `GET /{client}/secrets`.

## Deprecated 5.3 routes

| Deprecated 5.3 route | Replacement |
| --- | --- |
| `POST /{client}/disable` | `PATCH /{clientId}` with `{"status": "disabled"}` |
| `POST /{client}/reactivate` | `PATCH /{clientId}` with `{"status": "active"}` |
| `POST /{client}/delete` | `DELETE /{clientId}` |
| `POST /{client}/secrets/create` | `POST /{clientId}/secrets` |
| `POST /api/rest/v2/admin/oauth2/server/secrets/revoke` | `DELETE /{clientId}/secrets/{secretId}` |

`GET /{client}/secrets` is not deprecated or replaced. It is extended in place:

- The response is `{items, pagination, secrets}`. `items` and `pagination` are the new contract, and `page` and `pageSize` apply only to them.
- `secrets` is an object keyed by secret id, with the 5.3 field names and Unix timestamps, kept for existing callers. It is always the full, unpaged list, filtered by the inactive flag. It is deprecated.
- The query parameter is `includeInactive`. The 5.3 name, `includeinactive`, is kept as a deprecated alias. Send only one of them: sending both with different values returns `400`.

`secrets` and `includeinactive` are deprecated in favour of `items`, `pagination` and `includeInactive`, and will be removed in the next major version.

The response never contains the secret hash.

See [List client secrets](./oauth2-clients/openapi/list-client-secrets.api.mdx) for the full contract.

## Behaviour

- A `422` or `409` response lists its problems in `errors`. Each entry has a `pointer`, a `code` and a `detail`. `pointer` is a JSON Pointer to the request property, such as `#/redirectUris/1`, or `#/` for the whole request. The codes named on this page are the ones in `errors`; there is no top-level `code`.
- Request bodies are validated in two stages: the router's schema checks, then the business rules. A `422` lists every error found at the stage that failed. Some scalar values are converted instead of rejected with `invalidvalue`, such as the number `123` for a string.
- A malformed `clientId` or `secretId` returns `404`, the same as an unknown one.
- Clients are always owned by the system context. Clients owned by individual users are deferred.
- Disabling a client has two separate effects:
  - Tokens: its access tokens, refresh tokens and authorisation codes are revoked permanently. Reactivating the client does not restore them, so users must authorise it again.
  - Secrets: its secrets are not revoked. They are kept, but cannot be used while the client is disabled. They work again after reactivation, as long as they have not expired.
- `PATCH` accepts the fixed properties `id`, `clientIdentifier`, `type` and `grantTypes` if their value is unchanged. A different value returns `422` with code `readonlyfield`. It accepts `createdAt`, `modifiedAt` and `lastAccessedAt` with any value and ignores them. Properties that do not apply to the client are accepted if unchanged: a client without the `authorization_code` grant accepts `pkceRequired: null` and an empty `redirectUris`, and returns `422` with code `notallowed` for anything else.
- A client must be disabled before it can be deleted. Deleting it also deletes its redirect URIs, secrets, tokens, authorisation codes and user scope approvals.
- Secrets last one year. A client can hold at most two active secrets, which is enough to rotate them. The plain-text secret is returned only in the `201` response that creates it, with `Cache-Control: no-store`, and cannot be retrieved again, so store it immediately. Retries are not de-duplicated: each one creates another secret, up to the limit of two.
- A disabled client cannot be issued a secret. The request returns `409` with code `clientdisabled`.
- Creating a secret queues a notice to every user with `moodle/site:manageoauth2clients`, including site administrators.
- Revoking a secret does not revoke the tokens obtained with it.
- `PATCH` and `DELETE` on a client accept `If-Match`, compared using strong comparison. A tag that does not match an existing client's current ETag returns `412`, and nothing is changed or revoked. If two requests that would each change the client send the same `If-Match`, exactly one succeeds and the other returns `412`, or `404` if a deletion succeeded first. An update that changes nothing keeps the ETag, so another request with the same tag can still succeed. Requests without `If-Match` are unconditional: the last write wins.
- The client's `ETag` changes only when its configuration changes, including its `status`. `lastAccessedAt` and `modifiedAt` do not affect it, so after a `304` the `lastAccessedAt` you already hold may be out of date.
- `PATCH` and `DELETE` on a client, and creating a secret, return `409` with code `locktimeout` if another change to the client is still in progress. Nothing was changed, and the request can be retried.
- `lastAccessedAt` is updated on a best-effort basis, so it can lag behind the most recent token issue.
