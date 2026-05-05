# ozon-mcp

> 500,000 продавцов. Первый MCP для Ozon Seller API.

MCP-сервер для работы с [Ozon Seller API v3](https://docs.ozon.ru/api/seller/) из Claude, Cursor, Windsurf и других MCP-клиентов. 9 инструментов только для чтения данных по товарам, заказам, аналитике и финансам.

> **v3 endpoints**: все product/posting эндпоинты используют актуальные v3 (v2 deprecated). Stocks/prices на v1, categories на v2 (не deprecated).

## Quick start





### Claude Desktop



### Streamable HTTP



## 9 Read-only Tools

| # | Tool | Endpoint | Description |
|---|------|----------|-------------|
| 1 | `list_products` | `POST /v3/product/list` | List products (ID, offer_id, visibility) |
| 2 | `get_product` | `POST /v3/product/info/list` | Product details by offer_id/product_id/sku |
| 3 | `get_categories` | `POST /v2/category/tree` | Ozon category tree |
| 4 | `get_orders` | `POST /v3/posting/fbs/list` | FBS orders (seller-shipped) |
| 5 | `get_order` | `POST /v3/posting/fbs/get` | Single FBS order by posting number |
| 6 | `get_analytics` | `POST /v1/analytics/data` | Analytics: revenue, orders, returns |
| 7 | `get_finance_report` | `POST /v3/finance/transaction/list` | Financial transactions |
| 8 | `list_returns` | `POST /v3/returns/company/fbs` | FBS returns |
| 9 | `get_fbo_shipments` | `POST /v2/posting/fbo/list` | FBO shipments (Ozon fulfillment) |

## Examples

Ask Claude or any MCP client:

- "Show my Ozon products"
- "Sales analytics for last 30 days: revenue, orders, returns"
- "Show FBS orders for today"
- "Show financial report for January"
- "List FBS returns"


## Rate Limiting

Built-in throttling: 100 req/min per method (Ozon API limit).

## Development

Requires Node.js >= 18.


## License

MIT
