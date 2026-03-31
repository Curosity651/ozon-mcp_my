export function getToolDefinitions() {
  return [
    { name: "list_products", description: "List products in your Ozon store. Paginated via last_id + limit.", inputSchema: { type: "object", properties: { last_id: { type: "string", default: "" }, limit: { type: "number", default: 100 } } } },
    { name: "get_product", description: "Get detailed info for products by offer_id, product_id, or sku.", inputSchema: { type: "object", properties: { offer_id: { type: "array", items: { type: "string" } }, product_id: { type: "array", items: { type: "number" } }, sku: { type: "array", items: { type: "number" } } } } },
    { name: "create_product", description: "Import (create) new products. Pass array of product objects.", inputSchema: { type: "object", properties: { items: { type: "array", items: { type: "object" } } }, required: ["items"] } },
    { name: "update_stocks", description: "Update stock quantities. Array of {offer_id, product_id, stock, warehouse_id}.", inputSchema: { type: "object", properties: { stocks: { type: "array", items: { type: "object" } } }, required: ["stocks"] } },
    { name: "update_prices", description: "Update prices. Array of {offer_id, product_id, price, old_price, min_price}.", inputSchema: { type: "object", properties: { prices: { type: "array", items: { type: "object" } } }, required: ["prices"] } },
    { name: "get_categories", description: "Get Ozon product category tree.", inputSchema: { type: "object", properties: { category_id: { type: "number" }, language: { type: "string", default: "DEFAULT" } } } },
    { name: "get_orders", description: "List FBS orders (postings). Paginated via offset + limit.", inputSchema: { type: "object", properties: { dir: { type: "string", enum: ["ASC", "DESC"], default: "DESC" }, filter: { type: "object" }, limit: { type: "number", default: 50 }, offset: { type: "number", default: 0 } } } },
    { name: "get_order", description: "Get a single FBS order by posting number.", inputSchema: { type: "object", properties: { posting_number: { type: "string" } }, required: ["posting_number"] } },
    { name: "get_analytics", description: "Get seller analytics: revenue, units, returns. Specify date range and metrics.", inputSchema: { type: "object", properties: { date_from: { type: "string" }, date_to: { type: "string" }, metrics: { type: "array", items: { type: "string" } }, dimension: { type: "array", items: { type: "string" } }, filters: { type: "array", items: { type: "object" } }, sort: { type: "array", items: { type: "object" } }, limit: { type: "number", default: 1000 }, offset: { type: "number", default: 0 } }, required: ["date_from", "date_to", "metrics", "dimension"] } },
    { name: "get_finance_report", description: "Get financial transaction list: commissions, payouts, refunds.", inputSchema: { type: "object", properties: { filter: { type: "object" }, page: { type: "number", default: 1 }, page_size: { type: "number", default: 50 } }, required: ["filter"] } },
    { name: "list_returns", description: "List FBS returns for your company.", inputSchema: { type: "object", properties: { filter: { type: "object" }, limit: { type: "number", default: 50 }, last_id: { type: "number", default: 0 } } } },
    { name: "get_fbo_shipments", description: "List FBO (Fulfillment by Ozon) shipments.", inputSchema: { type: "object", properties: { dir: { type: "string", enum: ["ASC", "DESC"], default: "ASC" }, filter: { type: "object" }, limit: { type: "number", default: 50 }, offset: { type: "number", default: 0 } } } },
  ];
}

export function routeTool(name, args) {
  switch (name) {
    case "list_products": return { path: "/v3/product/list", body: { last_id: args.last_id || "", limit: args.limit || 100 } };
    case "get_product": return { path: "/v3/product/info/list", body: { offer_id: args.offer_id || [], product_id: args.product_id || [], sku: args.sku || [] } };
    case "create_product": return { path: "/v3/product/import", body: { items: args.items } };
    case "update_stocks": return { path: "/v1/product/import/stocks", body: { stocks: args.stocks } };
    case "update_prices": return { path: "/v1/product/import/prices", body: { prices: args.prices } };
    case "get_categories": return { path: "/v2/category/tree", body: { category_id: args.category_id, language: args.language || "DEFAULT" } };
    case "get_orders": return { path: "/v3/posting/fbs/list", body: { dir: args.dir || "DESC", filter: args.filter || {}, limit: args.limit || 50, offset: args.offset || 0, with: args.with || {} } };
    case "get_order": return { path: "/v3/posting/fbs/get", body: { posting_number: args.posting_number, with: args.with || {} } };
    case "get_analytics": return { path: "/v1/analytics/data", body: { date_from: args.date_from, date_to: args.date_to, metrics: args.metrics, dimension: args.dimension, filters: args.filters || [], sort: args.sort || [], limit: args.limit || 1000, offset: args.offset || 0 } };
    case "get_finance_report": return { path: "/v3/finance/transaction/list", body: { filter: args.filter, page: args.page || 1, page_size: args.page_size || 50 } };
    case "list_returns": return { path: "/v3/returns/company/fbs", body: { filter: args.filter || {}, limit: args.limit || 50, last_id: args.last_id || 0 } };
    case "get_fbo_shipments": return { path: "/v2/posting/fbo/list", body: { dir: args.dir || "ASC", filter: args.filter || {}, limit: args.limit || 50, offset: args.offset || 0, with: args.with || {} } };
    default: throw new Error("Unknown tool: " + name);
  }
}
