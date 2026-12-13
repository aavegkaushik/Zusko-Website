/**
 * Native Cloudflare Durable Object WebSocket subscriber for Customer Order Tracking.
 * Uses frame authentication (`?auth=frame`), bounded exponential backoff, and clean unmount.
 * Never leaks tokens into URLs and relies on existing HTTP polling when unavailable.
 */

function resolveOrigin(rawUrl) {
  try {
    return new URL(String(rawUrl || "").trim()).origin;
  } catch {
    return "";
  }
}

function isWorkersRealtimeHost(origin) {
  try {
    const host = new URL(origin).hostname.toLowerCase();
    return (
      host.endsWith(".workers.dev") ||
      host === "api.zusko.in" ||
      host === "zusko-api.zusko.workers.dev"
    );
  } catch {
    return false;
  }
}

function toWebSocketOrigin(origin) {
  if (origin.startsWith("https://")) return `wss://${origin.slice(8)}`;
  if (origin.startsWith("http://")) return `ws://${origin.slice(7)}`;
  return origin;
}

export function subscribeOrderTrackingWs({
  apiBaseUrl,
  socketUrl,
  orderId,
  token,
  onOrderEvent,
  onStatusChange,
}) {
  const targetOrigin = resolveOrigin(socketUrl || apiBaseUrl);
  if (!targetOrigin || !orderId || !token || typeof WebSocket === "undefined") {
    return () => {};
  }

  let disposed = false;
  let ws = null;
  let reconnectTimer = null;
  let connectTimeoutTimer = null;
  let heartbeatTimer = null;
  let attempts = 0;
  let stopReconnecting = false;

  const MAX_ATTEMPTS = 8;

  const clearTimers = () => {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    if (connectTimeoutTimer) {
      clearTimeout(connectTimeoutTimer);
      connectTimeoutTimer = null;
    }
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
  };

  const connectWs = () => {
    if (disposed || stopReconnecting) return;
    clearTimers();
    const wsUrl = `${toWebSocketOrigin(targetOrigin)}/ws/logistics?auth=frame`;

    try {
      ws = new WebSocket(wsUrl);
    } catch {
      onStatusChange?.(false);
      return;
    }

    connectTimeoutTimer = setTimeout(() => {
      if (ws && ws.readyState === WebSocket.CONNECTING) {
        try {
          ws.close(4000, "Timeout");
        } catch {
          // Ignore
        }
      }
    }, 10000);

    ws.onopen = () => {
      if (disposed) {
        ws.close(1000, "Disposed");
        return;
      }
      ws.send(JSON.stringify({ event: "auth", data: { token } }));
    };

    ws.onmessage = (evt) => {
      if (disposed) return;
      let parsed;
      try {
        parsed = JSON.parse(String(evt.data || ""));
      } catch {
        return;
      }
      const eventName = parsed?.event || parsed?.type;
      const payload = parsed?.data ?? parsed?.payload ?? {};
      if (!eventName) return;

      if (eventName === "socket:connected") {
        if (connectTimeoutTimer) {
          clearTimeout(connectTimeoutTimer);
          connectTimeoutTimer = null;
        }
        attempts = 0;
        onStatusChange?.(true);
        ws.send(JSON.stringify({ event: "join:order", data: { orderId } }));
        heartbeatTimer = setInterval(() => {
          if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ event: "ping", data: {} }));
          }
        }, 25000);
        return;
      }

      if (eventName === "auth:error" || eventName === "order:error") {
        const code = String(payload?.code || "");
        if (
          code === "AUTH_REVOKED" ||
          code === "AUTH_FORBIDDEN" ||
          code === "FORBIDDEN_ORDER_ROOM"
        ) {
          stopReconnecting = true;
        }
        return;
      }

      if (
        eventName === "order:status-updated" ||
        eventName === "order:updated" ||
        eventName === "order_status_updated" ||
        eventName === "support:ticket-created" ||
        eventName === "support:ticket-updated" ||
        eventName === "support:ticket-resolved"
      ) {
        onOrderEvent?.(eventName, payload);
      }
    };

    ws.onclose = (evt) => {
      clearTimers();
      onStatusChange?.(false);
      if (disposed || stopReconnecting || evt.code === 4001 || evt.code === 4003) {
        return;
      }
      if (attempts >= MAX_ATTEMPTS) return;
      const delayMs =
        Math.min(30000, 1500 * Math.pow(2, attempts)) +
        Math.floor(Math.random() * 500);
      attempts += 1;
      reconnectTimer = setTimeout(connectWs, delayMs);
    };
  };

  const init = async () => {
    const mode = String(import.meta.env.VITE_SOCKET_TRANSPORT || "auto")
      .trim()
      .toLowerCase();
    if (mode === "socketio") return;
    if (mode === "websocket" || isWorkersRealtimeHost(targetOrigin)) {
      connectWs();
      return;
    }

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 1500);
      const res = await fetch(`${targetOrigin}/health`, { signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) {
        const json = await res.json();
        if (json?.realtime?.transport === "cloudflare-do-websocket") {
          connectWs();
        }
      }
    } catch {
      // Fall back cleanly to HTTP polling
    }
  };

  void init();

  return () => {
    disposed = true;
    stopReconnecting = true;
    clearTimers();
    if (ws) {
      ws.onopen = null;
      ws.onmessage = null;
      ws.onerror = null;
      ws.onclose = null;
      try {
        ws.close(1000, "Unmount");
      } catch {
        // Ignore
      }
      ws = null;
    }
    onStatusChange?.(false);
  };
}
