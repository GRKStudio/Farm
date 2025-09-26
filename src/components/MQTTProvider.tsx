"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import mqtt, { IClientOptions, MqttClient } from "mqtt";

const KNOWN_PROTOCOL_VERSIONS = [5, 4, 3] as const;
type ProtocolVersion = (typeof KNOWN_PROTOCOL_VERSIONS)[number];

type ConnectOptions = {
  host: string;
  port?: string;
  path?: string;
  deviceId: string;
  clientId?: string;
  username?: string;
  password?: string;
  keepAlive?: number;
  useTLS?: boolean;
  protocolVersion?: ProtocolVersion;
};

type MQTTMessage = {
  topic: string;
  text: string;
  ts: number;
};

type MQTTStatus = "offline" | "connecting" | "online" | "reconnecting" | "error";

type MQTTContextValue = {
  status: MQTTStatus;
  topics: { cmd?: string; status?: string };
  messages: MQTTMessage[];
  connect: (opts: ConnectOptions) => void;
  disconnect: () => void;
  publishCmd: (payload: string) => void;
};

const DEFAULT_KEEPALIVE = 60;
const DEFAULT_PROTOCOL_VERSION: ProtocolVersion = 5;
const MESSAGE_LIMIT = 1000;
const FALLBACK_PORT: Record<"ws" | "wss", string> = {
  ws: "8083",
  wss: "8084",
};

const defaultUsername = process.env.NEXT_PUBLIC_MQTT_USERNAME?.trim() ?? "";
const defaultPassword = process.env.NEXT_PUBLIC_MQTT_PASSWORD?.trim() ?? "";

const MQTTContext = createContext<MQTTContextValue | null>(null);

function normalizeWsTarget(params: { host: string; port?: string; path?: string; useTLS?: boolean }) {
  let secure = params.useTLS !== false;
  let workingHost = params.host.trim();
  let workingPort = params.port?.trim();
  let workingPath = params.path?.trim() ?? "/mqtt";

  if (!workingHost) {
    throw new Error("MQTT host is required");
  }

  if (/^(ws|wss|http|https):\/\//i.test(workingHost)) {
    try {
      const parsed = new URL(workingHost);
      workingHost = parsed.hostname;
      if (parsed.port) {
        workingPort = parsed.port;
      }
      if (parsed.pathname && parsed.pathname !== "/") {
        workingPath = parsed.pathname;
      }
      secure = parsed.protocol === "ws:" || parsed.protocol === "http:" ? false : parsed.protocol === "wss:" || parsed.protocol === "https:";
    } catch (err) {
      console.warn("[MQTT] Failed to parse host URL", err);
    }
  }

  const normalizedPath = workingPath.startsWith("/") ? workingPath : `/${workingPath}`;
  const protocol: "ws" | "wss" = secure ? "wss" : "ws";
  const normalizedPort = workingPort && workingPort.length ? workingPort : FALLBACK_PORT[protocol];

  return {
    url: `${protocol}://${workingHost}:${normalizedPort}${normalizedPath}`,
    protocol,
    host: workingHost,
    port: normalizedPort,
    path: normalizedPath,
  };
}

function coerceProtocolVersion(value?: unknown): ProtocolVersion | undefined {
  if (value === undefined || value === null) return undefined;
  const numeric = typeof value === "number" ? value : Number.parseInt(String(value).trim(), 10);
  if (!Number.isFinite(numeric)) return undefined;
  return (KNOWN_PROTOCOL_VERSIONS.find((it) => it === numeric) ?? undefined) as ProtocolVersion | undefined;
}
function extractReasonCode(err: unknown): number | undefined {
  if (!err || typeof err !== "object") return undefined;
  const candidate = err as { code?: unknown; reasonCode?: unknown };
  if (typeof candidate.reasonCode === "number") return candidate.reasonCode;
  if (typeof candidate.code === "number") return candidate.code;
  return undefined;
}


const envPreferredProtocolVersion = coerceProtocolVersion(process.env.NEXT_PUBLIC_MQTT_PROTOCOL_VERSION);

export const useMQTT = () => {
  const value = useContext(MQTTContext);
  if (!value) {
    throw new Error("useMQTT must be used inside MQTTProvider");
  }
  return value;
};

export default function MQTTProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<MQTTStatus>("offline");
  const [topics, setTopics] = useState<{ cmd?: string; status?: string }>({});
  const [messages, setMessages] = useState<MQTTMessage[]>([]);
  const clientRef = useRef<MqttClient | null>(null);
  const connectAttemptRef = useRef(0);

  const disconnect = useCallback(() => {
    connectAttemptRef.current += 1;
    const current = clientRef.current;
    if (current) {
      current.removeAllListeners();
      current.end(true);
      clientRef.current = null;
    }
    setStatus("offline");
  }, []);

  const publishCmd = useCallback(
    (payload: string) => {
      const client = clientRef.current;
      const topic = topics.cmd;
      if (!client || !client.connected || !topic) return;
      client.publish(topic, payload, { qos: 0, retain: false });
    },
    [topics.cmd]
  );

  const connect = useCallback(
    (opts: ConnectOptions) => {
      const { host, port, path, deviceId } = opts;
      const trimmedDeviceId = deviceId.trim();
      if (!trimmedDeviceId) {
        console.error("[MQTT] Device ID is required");
        return;
      }

      let normalizedTarget;
      try {
        normalizedTarget = normalizeWsTarget({ host, port, path, useTLS: opts.useTLS });
      } catch (err) {
        console.error("[MQTT] Invalid connection target", err);
        setStatus("error");
        return;
      }

      const cmdTopic = `farm/${trimmedDeviceId}/cmd`;
      const statusTopic = `farm/${trimmedDeviceId}/status`;

      setTopics({ cmd: cmdTopic, status: statusTopic });
      setMessages([]);
      setStatus("connecting");

      const username = (opts.username ?? defaultUsername).trim();
      const password = (opts.password ?? defaultPassword).trim();

      const baseConnectionOptions: IClientOptions = {
        clean: true,
        reconnectPeriod: 2000,
        connectTimeout: 10000,
        keepalive: opts.keepAlive ?? DEFAULT_KEEPALIVE,
        resubscribe: true,
        clientId: opts.clientId?.trim() || `emqx_${trimmedDeviceId}_${Math.random().toString(16).slice(2)}`,
        username: username || undefined,
        password: password || undefined,
        rejectUnauthorized: true,
      };

      const existingClient = clientRef.current;
      if (existingClient) {
        existingClient.removeAllListeners();
        existingClient.end(true);
        clientRef.current = null;
      }

      const attemptId = ++connectAttemptRef.current;
      const preferredProtocol = coerceProtocolVersion(opts.protocolVersion);
      const protocolCandidates: ProtocolVersion[] = [];

      const appendCandidate = (candidate: ProtocolVersion | undefined) => {
        if (candidate === undefined) return;
        if (!protocolCandidates.includes(candidate)) {
          protocolCandidates.push(candidate);
        }
      };

      appendCandidate(preferredProtocol ?? envPreferredProtocolVersion ?? DEFAULT_PROTOCOL_VERSION);
      KNOWN_PROTOCOL_VERSIONS.forEach((version) => appendCandidate(version));

      const attemptConnection = (protocolIndex: number) => {
        if (connectAttemptRef.current !== attemptId) return;

        const protocolVersion = protocolCandidates[protocolIndex];
        if (!protocolVersion) {
          console.error("[MQTT] No protocol versions left to try");
          setStatus("error");
          return;
        }

        setStatus("connecting");

        const client = mqtt.connect(normalizedTarget.url, {
          ...baseConnectionOptions,
          protocolVersion,
        });
        clientRef.current = client;

        client.on("connect", () => {
          setStatus("online");
          client.subscribe(statusTopic, { qos: 0 }, (err) => {
            if (err) {
              console.error("[MQTT] Failed to subscribe status topic", err);
              return;
            }
            client.publish(cmdTopic, "SHOW", { qos: 0, retain: false });
          });
        });

        client.on("reconnect", () => setStatus("reconnecting"));
        client.on("offline", () => setStatus("offline"));
        client.on("end", () => setStatus("offline"));
        client.on("close", () => {
          if (!client.reconnecting) setStatus("offline");
        });
        client.on("error", (err) => {
          const message = typeof err?.message === "string" ? err.message : "";
          const reasonCode = extractReasonCode(err);
          const unacceptable = message.includes("Unacceptable protocol version") || reasonCode === 1;

          if (unacceptable && protocolIndex + 1 < protocolCandidates.length) {
            console.warn(`[MQTT] Broker refused protocol v${protocolVersion}, retrying with v${protocolCandidates[protocolIndex + 1]}`);
            client.removeAllListeners();
            client.end(true);
            if (clientRef.current === client) {
              clientRef.current = null;
            }
            setTimeout(() => attemptConnection(protocolIndex + 1), 0);
            return;
          }

          console.error("[MQTT] connection error", err);
          setStatus("error");
        });
        client.on("message", (topic, buffer) => {
          setMessages((prev) => {
            const next = [...prev, { topic, text: buffer.toString(), ts: Date.now() }];
            if (next.length > MESSAGE_LIMIT) next.splice(0, next.length - MESSAGE_LIMIT);
            return next;
          });
        });
      };

      attemptConnection(0);
    },
    []
  );

  useEffect(() => {
    return () => {
      connectAttemptRef.current += 1;
      if (clientRef.current) {
        clientRef.current.removeAllListeners();
        clientRef.current.end(true);
        clientRef.current = null;
      }
    };
  }, []);

  const value = useMemo(
    () => ({
      status,
      topics,
      messages,
      connect,
      disconnect,
      publishCmd,
    }),
    [status, topics, messages, connect, disconnect, publishCmd]
  );

  return <MQTTContext.Provider value={value}>{children}</MQTTContext.Provider>;
}


