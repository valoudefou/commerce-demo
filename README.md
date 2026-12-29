# Commerce Demo

I built and operate this storefront end to end, from the Nuxt frontend and catalog worker to search, autocomplete, and recommendations on K3s, the Java checkout, the Go receipt service, and the network edge. For demos, I tailor the product catalog in Google Sheets without redeploying the storefront.

[Try the storefront](https://demo.live-server1.com/trial). Enter **CARTIER**, open a product, and add it to your cart. Guest checkout creates a real order record and can send a confirmation email. The demo lets you simulate a payment without charging a card.

## Architecture

```mermaid
flowchart TB
    Visitor["Visitor"]
    Editor["Catalog editor"]
    CatalogSheet["Google Sheets<br/>Product catalog"]
    DeliverySheets["Google Sheets<br/>Order and newsletter exports"]
    SMTP["SMTP provider"]

    subgraph Platform["Self-hosted commerce infrastructure"]
        Edge["Nginx gateway<br/>HTTPS, route allowlist and rate limits"]
        Store["Single Nuxt storefront<br/>Catalog, cart, guest checkout and confirmation"]

        Worker["Catalog sync worker"]
        Router["Nginx stream<br/>Private TCP routes"]
        Catalog["Catalog API<br/>Docker"]
        Discovery["Search and autocomplete<br/>K3s"]
        Reco["Recommendations<br/>K3s"]
        DB[("Commerce PostgreSQL<br/>Catalog and orders")]
        Redis[("Redis<br/>Catalog cache and order events")]
        Orders["Java checkout and orders<br/>Docker"]
        Receipts["Go receipt service<br/>Docker"]
    end

    Visitor -->|"HTTPS"| Edge
    Edge -->|"Storefront and same-origin API routes"| Store
    Editor -->|"Edits products"| CatalogSheet
    Worker -->|"Reads catalog"| CatalogSheet
    Worker -->|"Upserts products"| DB
    Worker -.->|"Invalidates stale responses"| Redis
    Store -->|"Catalog, discovery, recommendations, checkout and receipts"| Router
    Router --> Catalog
    Router --> Discovery
    Router --> Reco
    Router --> Orders
    Router --> Receipts
    Catalog -->|"Reads products"| DB
    Catalog -->|"Caches responses"| Redis
    Discovery -->|"Queries the catalog"| DB
    Reco -->|"Reads products for ranking"| DB

    Orders -->|"Persists orders"| DB
    Orders -->|"Publishes order updates"| Redis
    Orders -->|"Sends confirmation email"| SMTP
    Orders -->|"Syncs orders and appends newsletter signups"| DeliverySheets
    Receipts -->|"Reads order details"| Orders

    classDef entry fill:#eff6ff,stroke:#2563eb,color:#172554,stroke-width:2px
    classDef service fill:#ecfdf5,stroke:#059669,color:#064e3b,stroke-width:1.5px
    classDef storage fill:#fff7ed,stroke:#c2410c,color:#431407,stroke-width:1.5px
    class Edge,Store entry
    class Worker,Router,Catalog,Discovery,Reco,Orders,Receipts service
    class CatalogSheet,DeliverySheets,DB,Redis storage
```

## Availability and hosting

| Runtime | Services |
| --- | --- |
| K3s | Catalog search, autocomplete, and recommendations |
| Docker | Catalog API, Java orders, and Go receipts on both private hosts. The catalog sync worker runs on one host. |

Nginx handles both public HTTPS requests and private TCP connections. Its stream module distributes new API connections across the two private hosts. If a connection fails to open, Nginx can try the other host. This passive check cannot detect an application error after the connection opens.

Each K3s API has one replica per private host. K3s restarts failed containers and replaces lost pods.

Patroni manages the PostgreSQL primary and synchronous standby. A routing service checks which PostgreSQL node reports itself as primary. For Redis, it requires agreement from two Sentinels and confirms the selected node’s role. It updates Nginx so new connections reach the current primary for each database.

**Planned edge separation.** The internet-facing host will serve the websites, proxy requests, and act as the SSH jump host. Backend services, databases, Kubernetes state, failover coordination, and application credentials will stay on the private network. The migration is pending. Maintaining automatic failover after the loss of either private host requires a third private voting host.

## Observability

```mermaid
flowchart LR
    Browser["Browser events and Web Vitals"] -->|"Via the Nuxt relay"| Collector["OpenTelemetry Collector"]
    Apps["Instrumented Commerce services"] -->|"OTLP"| Collector
    Logs["Gateway and backend logs"] -->|"Via log collectors"| Collector
    Collector --> Loki[("Loki<br/>Logs and browser events")]
    Collector --> Tempo[("Tempo<br/>Request traces")]
    Collector -->|"Sheets and span metrics"| Prometheus[("Prometheus<br/>Primary and standby")]
    Exporters["Infrastructure exporters and<br/>recommendation histograms"] -->|"Direct scrape"| Prometheus
    Loki --> Grafana["Grafana<br/>Commerce Overview"]
    Tempo --> Grafana
    Prometheus --> Grafana
```

Grafana shows service health, checkout and receipt activity, Sheets delivery outcomes, and browser analytics.

Recommendation p95 uses one histogram per K3s replica, exposed through Node Exporter’s textfile collector.

To investigate a slow or failed request, select its Nginx request ID in Grafana. Nuxt forwards that ID and the OpenTelemetry trace context to the recommendation and order services. Grafana filters Loki to the gateway entry and any backend logs carrying the ID, and shows the Tempo trace when it was sampled. The Collector preserves validated correlation IDs while sanitizing log messages.

## How checkout works

1. Nuxt forwards guest checkout to the Java order service after checking the cart against server-side catalog data.
2. Java validates the request, stores the order and line items in PostgreSQL, and sends a confirmation email. Order data is also synced to Google Sheets. Newsletter signups use a separate Sheets export.
3. Nuxt shows the confirmation. The same browser can request the order PDF through Nuxt, which calls the Go service to generate it from the matching order.

## Security and access

| Boundary | Control |
| --- | --- |
| Public gateway | Nginx terminates HTTPS, permits specific routes and methods, rate-limits requests, and caps request bodies. Nuxt checks the origin of guest checkout requests. |
| Guest order and receipt access | Nuxt checks browser-scoped authorization before showing the saved order or returning its PDF. Java and Go run on the private network. |
| Checkout recovery | Java verifies a signed recovery token before returning checkout state. |
| Catalog edits and service credentials | Spreadsheet permissions govern catalog edits. The worker uses a service account for Sheets. The three K3s APIs load their database credentials from Kubernetes Secrets. |
| Observability | Grafana dashboards require authentication. |
