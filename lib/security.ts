export function isSameOriginRequest(request: Request) {
  const origin = request.headers.get("origin");

  if (!origin) {
    return true;
  }

  return origin === new URL(request.url).origin;
}

export function rejectCrossOriginMutation(request: Request) {
  if (isSameOriginRequest(request)) {
    return null;
  }

  return Response.json({ error: "Cross-origin mutation rejected." }, { status: 403 });
}
