import {
  onRequestDelete,
  onRequestGet,
} from "./functions/api/gallery.js";

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...headers,
    },
  });
}

export default {
  fetch(request, env) {
    const { pathname } = new URL(request.url);

    if (pathname === "/api/gallery") {
      if (request.method === "GET") {
        return onRequestGet({ request, env });
      }
      if (request.method === "DELETE") {
        return onRequestDelete({ request, env });
      }
      return json(
        { error: "Method not allowed." },
        405,
        { Allow: "GET, DELETE" }
      );
    }

    if (pathname.startsWith("/api/")) {
      return json({ error: "Not found." }, 404);
    }

    return env.ASSETS.fetch(request);
  },
};
