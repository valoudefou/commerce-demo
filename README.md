# Commerce Demo

I built and operate this storefront end to end, from the Nuxt frontend and catalog worker to the Kubernetes recommendation service, Java checkout, Go receipt service, databases, and network edge. For demos, I tailor the product catalog in Google Sheets without redeploying the storefront.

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
        Router["HAProxy<br/>Health-checked routing"]
        Catalog["Catalog API"]
        Reco["Recommendation API<br/>Two K3s replicas"]
        CatalogDB[("PostgreSQL<br/>Catalog")]
        Cache[("Redis<br/>Catalog response cache")]

        Orders["Java checkout and orders<br/>Order validation and persistence"]
        OrdersDB[("PostgreSQL<br/>Orders and line items")]
        Receipts["Go receipt service<br/>PDF generation"]
    end

    Visitor -->|"HTTPS"| Edge
    Edge -->|"Storefront and same-origin API routes"| Store
    Editor -->|"Edits products"| CatalogSheet
    Worker -->|"Reads catalog"| CatalogSheet
    Worker -->|"Upserts products"| CatalogDB
    Worker -.->|"Invalidates stale responses"| Cache
    Store -->|"Products and recommendations"| Router
    Router --> Catalog
    Router --> Reco
    Catalog -->|"Reads products"| CatalogDB
    Catalog -->|"Caches responses"| Cache
    Reco -->|"Reads products for ranking"| CatalogDB

    Store -->|"Submits checkout and reads confirmations"| Orders
    Orders -->|"Persists orders"| OrdersDB
    Orders -->|"Sends confirmation email"| SMTP
    Orders -->|"Syncs orders and appends newsletter signups"| DeliverySheets
    Store -->|"Requests PDF"| Receipts
    Receipts -->|"Reads order details"| Orders

    classDef entry fill:#eff6ff,stroke:#2563eb,color:#172554,stroke-width:2px
    classDef service fill:#ecfdf5,stroke:#059669,color:#064e3b,stroke-width:1.5px
    classDef storage fill:#fff7ed,stroke:#c2410c,color:#431407,stroke-width:1.5px
    class Edge,Store entry
    class Worker,Router,Catalog,Reco,Orders,Receipts service
    class CatalogSheet,DeliverySheets,CatalogDB,OrdersDB,Cache storage
```

## Availability and hosting

The catalog API, search, autocomplete, Java orders, and Go receipts run on two private hosts. HAProxy health-checks both replicas and routes traffic to the healthy one if a replica fails. PostgreSQL uses a synchronous standby managed by Patroni, and Redis uses Sentinel to coordinate failover.

Recommendations run only on K3s, with one replica per private host. K3s restarts failed containers and replaces lost pods automatically. HAProxy routes traffic to healthy replicas. If both replicas are unavailable, requests can resume as soon as a restarted or replacement pod passes its health checks. If both hosts are down, recovery waits for an eligible host to return.

**Planned edge separation.** The internet-facing host will serve the websites, proxy requests, and act as the SSH jump host. Backend services, databases, Kubernetes state, failover coordination, and application credentials will stay on the private network. The migration is pending. Maintaining automatic failover after the loss of either private host requires a third private voting host.

## Observability

```mermaid
flowchart LR
    Browser["Browser<br/>Page views, checkout events, errors and Web Vitals"]
    Relay["Nuxt<br/>Same-origin telemetry endpoint"]
    Nginx["Nginx<br/>Access and error logs"]
    LogCollectors["Host and Kubernetes log collectors"]
    Apps["Nuxt, Catalog API, catalog worker,<br/>Java orders and Go receipts"]
    Reco["K3s recommendation service<br/>OpenTelemetry traces"]
    Metrics["Infrastructure metrics<br/>HAProxy, PostgreSQL, Redis, Docker and K3s"]
    Collector["OpenTelemetry Collector"]
    Loki[("Loki<br/>Logs and browser events")]
    Tempo[("Tempo<br/>Request traces")]
    Prometheus[("Prometheus<br/>Metrics")]
    Grafana["Grafana<br/>Commerce Overview"]

    Browser --> Relay -->|"OTLP"| Collector
    Nginx -->|"File logs"| LogCollectors
    Reco -->|"Pod logs"| LogCollectors
    LogCollectors -->|"OTLP"| Collector
    Apps -->|"Service telemetry"| Collector
    Reco -->|"OTLP traces"| Collector
    Prometheus -->|"Scrapes infrastructure exporters"| Metrics
    Prometheus -->|"Scrapes Commerce metrics"| Collector
    Collector --> Loki
    Collector --> Tempo
    Grafana -->|"Queries"| Loki
    Grafana -->|"Queries"| Tempo
    Grafana -->|"Queries"| Prometheus
```

- Grafana dashboards track Nginx upstream health, request latency, service traces, checkout and receipt activity, Google Sheets delivery outcomes, and browser analytics.
- Nginx request IDs link access logs to sampled Tempo traces for troubleshooting.
- Browser analytics use a same-origin OpenTelemetry relay. The recommendation service ranks locally and sends traces through the OpenTelemetry Collector to Tempo.
- The Collector processes and filters telemetry before exporting it. Prometheus scrapes infrastructure exporters directly and collects Commerce metrics exposed by the Collector.

## How checkout works

1. Nuxt forwards guest checkout to the Java order service after checking the cart against server-side catalog data.
2. Java validates the request, stores the order and line items in PostgreSQL, and sends a confirmation email. Order data is also synced to Google Sheets. Newsletter signups use a separate Sheets export.
3. Nuxt shows the confirmation. The same browser can request the order PDF through Nuxt, which calls the Go service to generate it from the matching order.

## Security and access

| Boundary | Control |
| --- | --- |
| Public gateway | Nginx terminates HTTPS, permits specific routes and methods, checks the origin for public writes, rate-limits requests, and caps request bodies. |
| Guest order and receipt access | Nuxt checks browser-scoped authorization before showing the saved order or returning its PDF. Java and Go run on the private network. |
| Checkout recovery | Java verifies a signed recovery token before returning checkout state. |
| Catalog edits and service credentials | Spreadsheet permissions govern catalog edits. The worker uses a service account for Sheets. Recommendation pods receive database credentials through a Kubernetes Secret. |
| Observability | Grafana dashboards require authentication. |
