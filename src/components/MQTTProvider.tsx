"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import mqtt, { IClientOptions, MqttClient } from "mqtt";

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

  const disconnect = useCallback(() => {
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

      const connectionOptions: IClientOptions = {
        clean: true,
        reconnectPeriod: 2000,
        connectTimeout: 10000,
        keepalive: opts.keepAlive ?? DEFAULT_KEEPALIVE,
        protocolVersion: 5,
        resubscribe: true,
        clientId: opts.clientId?.trim() || `emqx_${trimmedDeviceId}_${Math.random().toString(16).slice(2)}`,
        username: username || undefined,
        password: password || undefined,
        rejectUnauthorized: true,
      };

      if (clientRef.current) {
        clientRef.current.removeAllListeners();
        clientRef.current.end(true);
      }

      const client = mqtt.connect(normalizedTarget.url, connectionOptions);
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
    },
    []
  );

  useEffect(() => {
    return () => {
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

