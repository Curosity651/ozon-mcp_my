const RATE_LIMIT = 100;
const RATE_WINDOW_MS = 60_000;

export class OzonClient {
  #clientId;
  #apiKey;
  #baseUrl;
  #buckets = new Map();

  constructor({ clientId, apiKey, baseUrl = "https://api-seller.ozon.ru" }) {
    if (!clientId) throw new Error("OZON_CLIENT_ID is required");
    if (!apiKey) throw new Error("OZON_API_KEY is required");
    this.#clientId = clientId;
    this.#apiKey = apiKey;
    this.#baseUrl = baseUrl;
  }

  async #throttle(method) {
    const now = Date.now();
    let bucket = this.#buckets.get(method);
    if (!bucket) { bucket = []; this.#buckets.set(method, bucket); }
    while (bucket.length > 0 && bucket[0] <= now - RATE_WINDOW_MS) { bucket.shift(); }
    if (bucket.length >= RATE_LIMIT) {
      const waitMs = bucket[0] + RATE_WINDOW_MS - now + 10;
      await new Promise((r) => setTimeout(r, waitMs));
      return this.#throttle(method);
    }
    bucket.push(now);
  }

  async post(path, body = {}) {
    await this.#throttle(path);
    const url = this.#baseUrl + path;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Client-Id": this.#clientId,
        "Api-Key": this.#apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error("Ozon API " + path + " " + res.status + ": " + text);
    }
    return res.json();
  }
}
