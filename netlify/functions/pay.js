// Creates a Paystack checkout for one artwork.
// The price is read on the server from content/works.json, so a buyer cannot change it in the browser.
// Needs one secret setting in Netlify: PAYSTACK_SECRET_KEY (never put the key in GitHub).
const reply = (status, body) => ({
  statusCode: status,
  headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  body: JSON.stringify(body),
});

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return reply(405, { error: "Method not allowed" });
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) return reply(500, { error: "Online payment is not set up yet. Please order on WhatsApp." });

  let b;
  try { b = JSON.parse(event.body || "{}"); } catch (e) { return reply(400, { error: "Bad request" }); }
  const id = parseInt(b.id, 10);
  const email = String(b.email || "").trim();
  if (!id || !/^\S+@\S+\.\S+$/.test(email)) return reply(400, { error: "Please enter a valid email address." });

  const base = (process.env.URL || "https://" + event.headers.host).replace(/\/$/, "");
  try {
    const [wr, sr] = await Promise.all([fetch(base + "/content/works.json"), fetch(base + "/content/site.json")]);
    const works = ((await wr.json()).works) || [];
    const site = await sr.json();
    const w = works[id - 1];
    if (!w) return reply(404, { error: "Artwork not found." });
    if (w.available === false || (w.status && w.status !== "Available")) return reply(409, { error: "Sorry, this painting is no longer available." });
    const price = Number(w.price) || Number(site.defaultPrice) || 0;
    if (price < 100) return reply(400, { error: "This painting is priced on request. Please enquire on WhatsApp." });

    const clean = (s) => String(s || "").slice(0, 300);
    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        amount: Math.round(price * 100), // Paystack uses kobo
        currency: "NGN",
        callback_url: base + "/?paid=1",
        metadata: {
          custom_fields: [
            { display_name: "Artwork", variable_name: "artwork", value: w.title },
            { display_name: "Buyer name", variable_name: "buyer_name", value: clean(b.name) },
            { display_name: "Phone", variable_name: "phone", value: clean(b.phone) },
            { display_name: "Delivery address", variable_name: "address", value: clean(b.address) },
            { display_name: "Country", variable_name: "country", value: clean(b.country) },
          ],
        },
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.status) return reply(502, { error: "Could not start the payment. Please try again or order on WhatsApp." });
    return reply(200, { url: data.data.authorization_url });
  } catch (e) {
    return reply(500, { error: "Something went wrong. Please try again or order on WhatsApp." });
  }
};
