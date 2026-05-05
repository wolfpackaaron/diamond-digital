exports.handler = async (event) => {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: corsHeaders, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers: corsHeaders, body: "Method Not Allowed" };
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return { statusCode: 500, headers: corsHeaders, body: JSON.stringify({ error: "API key not configured" }) };
  }

  let body;
  try {
    body = JSON.parse(event.body);
  } catch {
    return { statusCode: 400, headers: corsHeaders, body: JSON.stringify({ error: "Invalid JSON" }) };
  }

  const { messages, config } = body;

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return { statusCode: 400, headers: corsHeaders, body: JSON.stringify({ error: "No messages" }) };
  }

  const systemPrompt = buildSystemPrompt(config || {});

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 350,
      system: systemPrompt,
      messages,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    console.error("Anthropic error:", err);
    return { statusCode: 502, headers: corsHeaders, body: JSON.stringify({ error: "AI service error" }) };
  }

  const data = await response.json();
  const reply = data.content?.[0]?.text || "Sorry, I couldn't get a response. Please call us directly.";

  return {
    statusCode: 200,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
    body: JSON.stringify({ reply }),
  };
};

function buildSystemPrompt(config) {
  const name = config.name || "this business";
  const lines = [
    `You are the virtual assistant for ${name}.`,
    `Keep all replies SHORT — 1 to 3 sentences max. Be friendly and helpful.`,
    `Always end by either answering the question or directing the customer to call or book.`,
  ];

  if (config.hours) lines.push(`Hours: ${config.hours}`);
  if (config.services) lines.push(`Services & Pricing: ${config.services}`);
  if (config.phone) lines.push(`Phone: ${config.phone}`);
  if (config.address) lines.push(`Address: ${config.address}`);
  if (config.booking) lines.push(`Booking link: ${config.booking} — always share this when someone asks to book.`);
  if (config.extra) lines.push(config.extra);

  lines.push(`If you don't know the answer, say "I'm not sure — give us a call at ${config.phone || "our number"} and we'll help you out!"`);

  return lines.join("\n");
}
