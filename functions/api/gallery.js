const GALLERY_TAG = "vertex-gallery";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function isConfigured(env) {
  return Boolean(
    env.CLOUDINARY_CLOUD_NAME &&
    env.CLOUDINARY_API_KEY &&
    env.CLOUDINARY_API_SECRET &&
    env.GALLERY_ADMIN_PASSWORD &&
    env.GALLERY_ADMIN_PASSWORD.length >= 16
  );
}

function authorize(request, env) {
  const expected = new TextEncoder().encode(env.GALLERY_ADMIN_PASSWORD);
  const authorization = request.headers.get("Authorization") || "";
  const provided = new TextEncoder().encode(
    authorization.startsWith("Bearer ") ? authorization.slice(7) : ""
  );
  let difference = expected.length ^ provided.length;
  for (let index = 0; index < Math.max(expected.length, provided.length); index += 1) {
    difference |= (expected[index] || 0) ^ (provided[index] || 0);
  }
  return difference === 0;
}

async function cloudinaryRequest(env, path, init = {}) {
  let response;
  try {
    response = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(env.CLOUDINARY_CLOUD_NAME)}${path}`,
      {
        ...init,
        headers: {
          Authorization: `Basic ${btoa(`${env.CLOUDINARY_API_KEY}:${env.CLOUDINARY_API_SECRET}`)}`,
          ...init.headers,
        },
      }
    );
  } catch (error) {
    console.error("Cloudinary API request failed", error);
    return { error: json({ error: "Could not reach Cloudinary. Try again later." }, 502) };
  }

  let data;
  try {
    data = await response.json();
  } catch {
    return { error: json({ error: "Cloudinary returned an invalid response." }, 502) };
  }

  if (!response.ok) {
    console.error("Cloudinary API returned status", response.status);
    const message = response.status === 401
      ? "Cloudinary rejected the API credentials. Check the Worker secrets."
      : `Cloudinary request failed (${response.status}).`;
    return { error: json({ error: message }, 502) };
  }

  return { data };
}

function requireAdmin(request, env) {
  if (!isConfigured(env)) {
    return json({
      error: "Configure the Cloudinary credentials and a gallery admin password (at least 16 characters) in Cloudflare Worker secrets.",
    }, 503);
  }
  if (!authorize(request, env)) {
    return json({ error: "Incorrect gallery admin password." }, 401);
  }
  return null;
}

export async function onRequestGet({ request, env }) {
  const authError = requireAdmin(request, env);
  if (authError) {
    return authError;
  }

  const cursor = new URL(request.url).searchParams.get("cursor");
  const search = await cloudinaryRequest(env, "/resources/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      expression: `tags=${GALLERY_TAG}`,
      sort_by: [{ created_at: "desc" }],
      max_results: 100,
      fields: ["public_id", "secure_url", "context"],
      ...(cursor ? { next_cursor: cursor } : {}),
    }),
  });
  if (search.error) {
    return search.error;
  }

  const resources = Array.isArray(search.data.resources)
    ? search.data.resources.map((resource) => {
        const context = resource.context?.custom || {};
        return {
          public_id: resource.public_id,
          secure_url: resource.secure_url,
          title: context.caption || resource.public_id.split("/").pop().replace(/[-_]/g, " "),
          category: context.category || "other",
        };
      })
    : [];
  return json({ resources, next_cursor: search.data.next_cursor || null });
}

export async function onRequestDelete({ request, env }) {
  const authError = requireAdmin(request, env);
  if (authError) {
    return authError;
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Request body must be valid JSON." }, 400);
  }

  const publicId = body?.publicId;
  if (
    typeof publicId !== "string" ||
    publicId.length === 0 ||
    publicId.length > 255 ||
    /[\u0000-\u001f\u007f]/.test(publicId) ||
    publicId.split("/").some((part) => part === "." || part === "..")
  ) {
    return json({ error: "A valid gallery image ID is required." }, 400);
  }

  let encodedPublicId;
  try {
    encodedPublicId = publicId.split("/").map(encodeURIComponent).join("/");
  } catch {
    return json({ error: "A valid gallery image ID is required." }, 400);
  }
  const resource = await cloudinaryRequest(
    env,
    `/resources/image/upload/${encodedPublicId}`
  );
  if (resource.error) {
    return resource.error;
  }
  if (!resource.data.tags?.includes(GALLERY_TAG)) {
    return json({ error: "That image is not part of the uploaded gallery." }, 404);
  }

  const deleteBody = new URLSearchParams();
  deleteBody.set("public_ids[]", publicId);
  const deletion = await cloudinaryRequest(env, "/resources/image/upload", {
    method: "DELETE",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: deleteBody.toString(),
  });
  if (deletion.error) {
    return deletion.error;
  }

  if (deletion.data.deleted?.[publicId] !== "deleted") {
    return json({ error: "Cloudinary did not confirm the image deletion." }, 502);
  }
  return json({ deleted: true });
}
