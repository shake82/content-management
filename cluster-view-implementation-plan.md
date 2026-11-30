# Cluster View Implementation Plan

Add a read-only Cluster View to PHO. Users start with a table of Kubernetes namespaces and a cluster-wide summary, open a namespace to see its secrets, and open a secret to inspect its certificate chain and issues. The first catalog response supplies every level of the view.

## Scope and sources

The requested deliverable is an implementation plan. [requirements.md](requirements.md) supplies the product behavior and test requirements, and [sample.json](sample.json) supplies the example API payload. Imperative text in the attachments describes the proposed application behavior. Route names, component interfaces, and work ownership below are implementation choices.

## Application architecture

### Header and URL state

Add `Cluster View` immediately after `Vault View` in `directNavigationItems` in `src/app/navigation.ts`. That list feeds both the desktop header and the mobile navigation. Use one `lg` breakpoint for the header links and navigation drawer so the full menu fits when Staging Certificates is visible. Follow Vault View's access model and leave endpoint authorization to the API. Mount `ClusterViewPage` through `routePage` in `src/app/App.tsx`, using the route contract below.

| Level | URL |
| --- | --- |
| Root | `/cluster` |
| Namespace | `/cluster?namespace=elis-smktest` |
| Secret | `/cluster?namespace=elis-smktest&secretId=123` |

Add `routes.cluster`, `clusterNamespaceRoute(namespace: string)`, and `clusterSecretRoute(namespace: string, secretId: number)` in `src/app/routes.ts`. Build query strings with `URLSearchParams`. In `src/features/cluster/clusterLocation.ts`, export `readClusterLocation(params: URLSearchParams): ClusterLocation`. Its discriminated result has `kind: 'root' | 'namespace' | 'secret' | 'invalid'`, with `namespace` on namespace and secret locations and numeric `secretId` on secret locations. Validate the globally unique ID as a decimal safe integer and check that the secret belongs to the namespace in the URL. A secret ID without a namespace, an empty namespace parameter, and a malformed ID are invalid locations.

Changing query parameters keeps the same route element mounted. The URL is the source of truth for the selected view, so breadcrumb links, browser back and forward, and direct links all resolve through the same code. An unknown namespace, unknown secret, or invalid location gets a message and a link to the nearest available ancestor after the catalog loads.

### API and catalog lifecycle

Implement `getClusterCatalog(): Promise<ClusterSecret[]>` in `src/api/clusterApi.ts`. Call `getJson('/secret/k8scatalog.json')` to match the existing Vault mock pattern. The Axios base URL already includes `/api`. Expect a top-level array with `id`, `namespace`, `name`, `type`, `entryType`, `expirationDate`, and `certChainDetails`. The nested object carries `certificates` and `issues`. Use [sample.json](sample.json) as the API test fixture. Add the sample secret and a certificate-free example in a second namespace to `public/api/secret/k8scatalog.json`.

Define the wire and normalized types in `src/features/cluster/clusterCatalogTypes.ts`. Preserve server IDs, names, issue values, and certificate metadata. Normalize absent or null chain details or arrays to empty arrays, and absent expiration to `null`. Treat a non-array response as a load error. Reuse `KeystoreCertificate` and `KeystoreIssue` from `src/features/vault/common/detailTypes.ts`. Those types already allow the sample's `fingerpring` spelling, and the existing certificate date parser supports values such as `2026-01-28T00:00:000Z`.

Implement `useClusterCatalog(): ApiState<ClusterSecret[]>` in `src/features/cluster/useClusterCatalog.ts`. Reuse `useApi` for state and stale-result handling. Keep the request promise in a hook-local ref for the lifetime of the mounted page so development `StrictMode` effect replay shares the initial request. Clear that ref on explicit retry before calling `refetch`. The page calls the hook without location dependencies. Drilldown, breadcrumbs, browser history within the view, and opening a certificate modal all read the loaded catalog. A fresh visit from another feature or a browser reload starts a new load. Pagination and separate detail requests are outside the API contract.

### Namespace hierarchy and totals

Implement the pure `buildClusterCatalog(secrets: readonly ClusterSecret[]): ClusterCatalog` in `src/features/cluster/buildClusterCatalog.ts`. Group records by exact namespace name using a `Map`. Count each record once at the root and once in its namespace. Contents show secret totals and counts by `entryType`. Issue totals count each reported issue occurrence by severity and issue type, including repeated issues on the same secret. A certificate chain's length has no effect on secret totals. Keep unknown entry types and issue severities visible and use neutral styling for unknown severities. Display an empty issue summary as “No issues reported.”

Build row, namespace, and root totals together in one pass over records and their issue lists. Sort namespaces by name and secrets by name with ID as the tie-breaker. Memoize the catalog by API result in the page and resolve the URL against the derived namespace and rows. Keep the aggregation independent of React and Vault's secret-engine tree.

The shared feature types live in `clusterCatalogTypes.ts`. Work packages can use these field names and shapes immediately.

| Type | Fields |
| --- | --- |
| `ClusterSecret` | `id: number`, `namespace: string`, `name: string`, `type: string`, `entryType: string`, `expirationDate: string \| null`, `certChainDetails: { certificates: KeystoreCertificate[]; issues: KeystoreIssue[] }` |
| `ClusterIssueSummary` | `Record<string, { count: number; issueCountsByType: Record<string, number> }>` |
| `ClusterSummaryData` | `secretCount: number`, `entryTypeCounts: Record<string, number>`, `issueSummaryBySeverity: ClusterIssueSummary` |
| `ClusterSecretRow` | `secret: ClusterSecret`, `issueSummaryBySeverity: ClusterIssueSummary` |
| `ClusterNamespace` | `name: string`, `summary: ClusterSummaryData`, `secrets: ClusterSecretRow[]` |
| `ClusterCatalog` | `summary: ClusterSummaryData`, `namespaces: ClusterNamespace[]` |

### Views and component interfaces

Follow Vault View's Mantine table, summary, and issue presentation. Use semantic tables with scroll containers and keyboard-focusable links on namespace and secret names. For breadcrumbs, link every ancestor and mark the current level with `aria-current="page"`. Reuse the existing `summary-strip` styling and `IssueTooltipContent` formatting.

| Component | Props | Behavior |
| --- | --- | --- |
| `ClusterSummary` | `summary: ClusterSummaryData`, `namespaceCount?: number` | Shows consolidated contents and issues at root and namespace levels. The root also passes the namespace count. |
| `ClusterIssueBadges` | `summary: ClusterIssueSummary` | Shows counts by severity with a tooltip breakdown by issue type. Enable Mantine Tooltip focus events on the focusable badges. Both tables and the summary use it. |
| `ClusterNamespacesTable` | `namespaces: readonly ClusterNamespace[]` | Shows namespace, secret count, contents by entry type, and issues. The name links to the namespace route. |
| `ClusterSecretsTable` | `rows: readonly ClusterSecretRow[]` | Shows secret name, ID, Kubernetes type, entry type, expiration, and issues. The name links to the detail route. Use the existing date formatter for expiration. |
| `ClusterBreadcrumbs` | `namespace?: string`, `secretName?: string` | Shows `Cluster View`, then the namespace, then the secret as applicable. |
| `ClusterSecretDetail` | `secret: ClusterSecret` | Shows secret metadata, a visible list of reported issue severity and type, and the certificate chain. Each certificate opens the existing detail modal. |
| `ClusterViewPage` | None | Loads and memoizes the catalog, resolves the URL, and renders the matching view. Uses `StatusView` for loading, retryable request errors, empty catalogs, and missing records. |

For `ClusterSecretDetail`, adapt the secret to the `KeystoreKeyEntry` input of `CertificateTree` using `name` as the alias and `null` for `lastModifiedDate`. Pass the nested certificates and issues through. Reuse `CertificateDetailsModal` for subject, issuer, serial, and certificate dates. Display an empty chain with the existing tree empty state. Keep certificate selection in the detail component and key it by the secret's global ID so changing secrets resets the modal. Issue rollups use API issues, while date-based badges on individual certificates follow the existing certificate status logic.

## Parallel work packages

Use the interfaces above as the shared contract. Each package owns its colocated unit tests and can develop against small typed fixtures. The files in the table are relative to `src/features/cluster/` unless a full path is shown.

| Package | Owned files and deliverable | Dependencies |
| --- | --- | --- |
| 1. API and loading | `clusterCatalogTypes.ts`, `src/api/clusterApi.ts`, `useClusterCatalog.ts`. Implement the endpoint, normalization, request lifecycle, and retry. Publish the shared types first so other branches can import them. | Can start immediately. |
| 2. Hierarchy and totals | `buildClusterCatalog.ts`. Group secrets, sort rows, build contents and issue rollups. | Shared types from 1. |
| 3. Routes and header | `src/app/routes.ts`, `src/app/navigation.ts`, `clusterLocation.ts`, and navigation tests in `src/components/navigation/NavMenu.test.tsx`. Deliver URLs, parsing, order, and active state. | Can start immediately. |
| 4. Summary and issues | `ClusterSummary.tsx` and `ClusterIssueBadges.tsx`. Render contents, severity counts, and issue-type breakdowns. | Shared types from 1. |
| 5. Namespace table | `ClusterNamespacesTable.tsx`. Render namespace rows and links. | Compile against 1, 3, and 4. Develop against the agreed props. |
| 6. Secret table | `ClusterSecretsTable.tsx`. Render secret metadata, issue totals, and detail links. | Compile against 1, 3, and 4. Develop against the agreed props. |
| 7. Breadcrumbs | `ClusterBreadcrumbs.tsx`. Render ancestor links and the current location. | Route helpers from 3. |
| 8. Certificate detail | `ClusterSecretDetail.tsx`. Render metadata and issues, adapt the certificate chain, and wire the existing modal. | Shared types from 1 and existing certificate components. |
| 9. Page and app registration | `ClusterViewPage.tsx` and `src/app/App.tsx`. Compose the view, handle page states, and register its route and error boundary. | 1–8 for end-to-end checks. Page tests can mock the hook and route data during development. |
| 10. Integration and verification | `src/app/App.cluster.test.tsx` and manual browser/API checks. Exercise the real route, components, and shared request behavior from the header through detail and back. | Draft the fixture and test from the contract. Run after 9. |

With four workers, start packages 1–4 together. Package 1 publishes the type file first while 2 and 4 draft implementation and test fixtures from the contract. Start 5–8 as workers free up. Package 10 can draft its fixture and scenarios while 9 integrates. Apply the shared types and route helpers first, then merge components and the catalog builder before page registration. Keep all `App.tsx` edits with package 9 and the cross-feature test with package 10. If a contract changes, the owning package updates it and lets affected workers know before integration.

## Test and acceptance criteria

Use colocated Vitest and Testing Library tests with `renderApp` for components. Give each new UI component in the component table a unit test, and update `NavMenu` tests for the new entry. Use flat `it` tests and combine related assertions when they share one setup. Give loading failure and other distinct scenarios their own setup where needed.

| Area | Acceptance check |
| --- | --- |
| API and loading | The adapter calls `/secret/k8scatalog.json` relative to the API base, reads the array fixture, and handles missing optional chain fields. Verify a single initial request under `StrictMode` and a fresh request on explicit retry. |
| Catalog model | A fixture with multiple namespaces, several secrets in one namespace, repeated issue types, and a clean secret proves grouping and exact totals at both levels. Use repeated secret names across namespaces to catch accidental cross-namespace selection. |
| Header and routes | Cluster View follows Vault View in the navigation and stays active for all Cluster URLs. Route helpers encode values, and the parser handles missing or invalid identifiers. Check desktop navigation near the mobile breakpoint and check that the mobile drawer closes after following the link. |
| Tables and summaries | Namespace rows show each namespace's totals and link to the correct list. Secret rows show metadata, issues, and the correct detail link. Root and namespace summaries show their respective totals. Verify that a severity badge exposes its issue-type breakdown on keyboard focus. |
| Breadcrumbs and detail | Ancestors link to the expected URLs and the current crumb is marked. The selected secret displays reported issues, the sample's three certificates, and metadata in the certificate modal when a certificate is selected. Cover missing chain data with a separate setup. |
| Page states | Loading, error with retry, zero-record catalog, and unknown namespace or secret have clear states. A missing secret in a valid namespace can return to that namespace. |
| Integration | Enter through the header, open a namespace and secret, open a certificate, and return via breadcrumbs or browser history. Confirm one catalog request for the journey. A direct secret URL loads the same detail after one catalog request. |

Run `npm test` and `npm run build` after integration. The pre-change test run passed 88 tests across 63 files. Smoke-test the `.json` fixture in the production preview and confirm that a bookmarked Cluster URL serves the application on reload. If deployed catalog volume causes slow rendering, measure the namespace with the most secrets before choosing a client-side rendering change.

## Confirmed implementation assumptions

- Secret IDs are unique across all namespaces.
- The application uses the existing `.json` pattern for mocking the Cluster catalog request.
- All secrets share one record shape. Certificates are optional and `entryType` is `UNKNOWN` when the type is unavailable.
