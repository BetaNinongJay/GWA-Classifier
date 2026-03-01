/**
 * Calls your backend model.
 * Expected response example:
 *   { "p_low": 0.63, "label": "LOW", "model": "DecisionTree" }
 */
export async function apiPredict(apiUrl, payload) {
  const res = await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`API error (${res.status}): ${text || res.statusText}`);
  }

  const data = await res.json();
  return data;
}
