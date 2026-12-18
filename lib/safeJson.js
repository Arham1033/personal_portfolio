// Parse a fetch response without ever throwing on HTML/error pages.
// A 500 from the server used to return an HTML page, and res.json()
// then crashed with: Unexpected token '<', "<!DOCTYPE "... is not valid JSON
export async function readJson(res) {
  try {
    const text = await res.text();
    if (!text) return {};
    return JSON.parse(text);
  } catch {
    return { message: `Request failed (${res.status})` };
  }
}
