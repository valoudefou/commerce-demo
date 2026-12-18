# Commerce Demo

I built and operate this storefront end to end, from the Nuxt frontend and catalog worker to the Kubernetes recommendation service, Java checkout, Go receipt service, databases, and network edge. I use Google Sheets to change the products visitors see without redeploying the storefront.

[Try the storefront](https://demo.live-server1.com/trial). Enter **CARTIER**, open a product, and add it to your cart to try the simulated checkout.

## Architecture

```mermaid
flowchart TB
    Visitor["Public visitor"]
    Operator["Catalog editor"]
    Sheets["Google Sheets<br/>Product catalog"]
    SMTP["SMTP provider"]

    subgraph Platform["Self-hosted commerce infrastructure"]
        Edge["Nginx gateway<br/>HTTPS and route allowlist<br/>Same-origin writes and rate limits"]

        subgraph Trial["Public trial"]
            PublicStore["Nuxt storefront<br/>Catalog selection, products, cart"]
            Simulation["Browser-only demo checkout<br/>Test payment and confirmation"]
        end

        subgraph Private["Private commerce services"]
            Worker["Catalog sync worker"]
            Catalog["Catalog API"]
            Router["HAProxy<br/>Health-checked routing"]
            subgraph Cluster["Self-managed Kubernetes · K3s"]
                Reco["Recommendation API<br/>Two replicas rank products"]
            end
            CatalogDB[("PostgreSQL<br/>Catalog data")]
            Cache[("Redis<br/>Catalog response cache")]
            StaffStore["Private Nuxt storefront"]
            Orders["Java checkout and orders<br/>Input validation and signed recovery tokens"]
            OrdersDB[("PostgreSQL<br/>Checkouts, purchases, and line items")]
            Confirmation["Nuxt order confirmation"]
            Receipts["Go receipt service<br/>Generates PDF invoices"]
        end
    end

    Visitor -->|"HTTPS"| Edge
    Edge -->|"Public storefront routes"| PublicStore
    Edge -->|"Trusted network access"| StaffStore
    PublicStore --> Simulation

    Operator -->|"Edits products"| Sheets
    Worker -->|"Reads with a service account"| Sheets
    Worker -->|"Upserts products"| CatalogDB
    PublicStore -->|"Products and recommendations"| Router
    StaffStore -->|"Products and recommendations"| Router
    Router --> Catalog
    Router --> Reco
    Catalog -->|"Reads catalog"| CatalogDB
    Catalog -->|"Reads and writes cached responses"| Cache
    Worker -.->|"Invalidates stale catalog cache"| Cache
    Reco -->|"Reads product data and ranks results"| CatalogDB

    StaffStore -->|"Submits checkout"| Orders
    Orders -->|"Saves purchase data"| OrdersDB
    Orders -->|"Sends order email"| SMTP
    Orders -->|"Returns order reference"| Confirmation
    Confirmation <-->|"Requests and displays PDF"| Receipts
    Receipts -->|"Fetches the matching order"| Orders

    classDef entry fill:#eff6ff,stroke:#2563eb,color:#172554,stroke-width:2px
    classDef service fill:#ecfdf5,stroke:#059669,color:#064e3b,stroke-width:1.5px
    classDef storage fill:#fff7ed,stroke:#c2410c,color:#431407,stroke-width:1.5px
    class Edge,PublicStore,Simulation entry
    class Worker,Catalog,Router,Reco,StaffStore,Orders,Confirmation,Receipts service
    class Sheets,CatalogDB,OrdersDB,Cache storage
```

### Recommendation observability

```mermaid
flowchart LR
    Reco["Recommendation API<br/>K3s"] -->|"OpenTelemetry traces<br/>OTLP"| Tempo[("Grafana Tempo<br/>Trace storage")]
    Grafana["Grafana<br/>Trace exploration"] -->|"Queries traces"| Tempo
```

## How it works

- **Catalog updates.** I edit products in Google Sheets. A scheduled worker reads the changes and upserts them into PostgreSQL. Nuxt reads products through the catalog API. The API caches responses in Redis, and the worker invalidates the cache when the catalog changes.
- **Product recommendations.** HAProxy sends recommendation requests to two replicas in my K3s cluster. The service reads catalog data and ranks products for the storefront.
- **Recommendation traces.** OpenTelemetry instruments recommendation requests. The service sends traces to Tempo over OTLP, and Grafana queries Tempo to display them.
- **Private checkout and receipts.** The Java service validates checkout requests, persists orders and line items in PostgreSQL, sends order notifications through SMTP, and returns an order reference. The Nuxt confirmation page uses that reference to request a PDF from the Go receipt service. The Go service reads order details from Java and generates the invoice.
- **Public trial.** The demo uses test payment details and a browser-only confirmation. It collects no personal details and creates no backend order or charge.

## Security and access

| Boundary | Control |
| --- | --- |
| Public gateway | Nginx terminates HTTPS, permits specific routes and methods, and checks the request origin for public POSTs. |
| Public request limits | Nginx rate-limits dynamic requests per source IP and caps public request bodies. |
| Private checkout and receipt access | The network access rule restricts the Java order and Go receipt routes to trusted clients. The order reference identifies the record inside that boundary. |
| Checkout recovery | Java verifies a signed recovery token before returning checkout state. |
| Catalog edits and service credentials | Spreadsheet permissions govern editing. The worker authenticates to Sheets with a service account, and the recommendation pods receive their database credentials through a Kubernetes Secret. |
