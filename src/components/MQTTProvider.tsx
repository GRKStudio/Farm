"use client";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import mqtt, { MqttClient } from "mqtt";

type ConnectOpts = {
  host: string;
  port: string;
  path: string;
  clientId?: string;
  deviceId: string;
  username?: string;
  password?: string;
};

type MqttCtx = {
  status: "offline" | "online" | "reconnecting" | "error";
  topics: { cmd?: string; status?: string };
  messages: Array<{ topic: string; text: string; ts: number }>;
  connect: (opts: ConnectOpts) => void;
  disconnect: () => void;
  publishCmd: (text: string) => void;
};

const defaultUsername = process.env.NEXT_PUBLIC_MQTT_USERNAME ?? "qwerty123";
const defaultPassword = process.env.NEXT_PUBLIC_MQTT_PASSWORD ?? "Qwerty123";

const Ctx = createContext<MqttCtx | null>(null);

function sanitizeConnectionTarget(opts: { host: string; port: string; path: string }) {
  const rawHost = opts.host.trim();
  const rawPort = opts.port.trim();
  const rawPath = opts.path.trim();

  let hostname = rawHost;
  let port = rawPort;
  let path = rawPath;
  let protocol: "ws" | "wss" = "wss";

  if (hostname.startsWith("ws://") || hostname.startsWith("wss://")) {
    try {
      const u = new URL(hostname);
      protocol = (u.protocol.replace(":", "") as "ws" | "wss") || "wss";
      hostname = u.hostname;
      if (u.port) port = u.port;
      if (u.pathname && u.pathname !== "/") path = u.pathname;
    } catch (err) {
      console.warn("[MQTT] failed to parse host as URL", err);
    }
  }

  if (hostname.includes("/")) {
    const [h, ...rest] = hostname.split("/");
    hostname = h;
    const extraPath = rest.join("/");
    if (extraPath) path = `/${extraPath}`;
  }

  if (!path) path = "/mqtt";
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${protocol}://${hostname}:${port}${normalizedPath}`;

  return {
    url,
    debug: { url, hostname, port, path: normalizedPath, protocol },
  };
}

export const useMQTT = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("MQTTProvider missing");
  return v;
};

export default function MQTTProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<MqttCtx["status"]>("offline");
  const [topics, setTopics] = useState<MqttCtx["topics"]>({});
  const [messages, setMessages] = useState<MqttCtx["messages"]>([]);
  const clientRef = useRef<MqttClient | null>(null);

  const publishCmd = useCallback(
    (text: string) => {
      const topic = topics.cmd;
      const client = clientRef.current;
      if (!client || !client.connected || !topic) return;
      client.publish(topic, text, { qos: 0, retain: false });
    },
    [topics]
  );

  const connect = useCallback(
    (opts: ConnectOpts) => {
      const { host, port, path, deviceId } = opts;
      const cmd = `farm/${deviceId}/cmd`;
      const statusTopic = `farm/${deviceId}/status`;
      setTopics({ cmd, status: statusTopic });

      clientRef.current?.end(true);

      const sanitized = sanitizeConnectionTarget({ host, port, path });
      const clientId = opts.clientId?.trim() || `sfw_${deviceId}_${Math.random().toString(16).slice(2)}`;
      const resolvedUsername = (opts.username ?? defaultUsername).trim();
      const resolvedPassword = (opts.password ?? defaultPassword).trim();
      const username = resolvedUsername.length ? resolvedUsername : undefined;
      const password = resolvedPassword.length ? resolvedPassword : undefined;

      console.debug("[MQTT] connecting", { ...sanitized.debug, clientId, hasUsername: Boolean(username) });
      const c = mqtt.connect(sanitized.url, {
        clientId,
        clean: true,
        reconnectPeriod: 2000,
        connectTimeout: 10_000,
        username,
        password,
        protocolId: "MQTT",
        protocolVersion: 4,
      });
      clientRef.current = c;

      c.on("connect", () => {
        console.debug("[MQTT] connected", { topic: statusTopic });
        setStatus("online");
        c.subscribe(statusTopic, { qos: 0 }, (err) => {
          if (err) {
            console.error("MQTT subscribe error", err);
            return;
          }
          publishCmd("SHOW");
        });
      });
      c.on("reconnect", () => setStatus("reconnecting"));
      c.on("close", () => {
        console.debug("[MQTT] closed");
        setStatus("offline");
      });
      c.on("error", (err) => {
        console.error("MQTT connection error", err);
        setStatus("error");
        c.end(true);
      });
      c.on("message", (topic, payload) => {
        setMessages((prev) => [...prev, { topic, text: payload.toString(), ts: Date.now() }]);
      });
    },
    [publishCmd]
  );

  const disconnect = useCallback(() => {
    clientRef.current?.end(true);
    clientRef.current = null;
    setStatus("offline");
  }, []);

  useEffect(() => () => {
    clientRef.current?.end(true);
  }, []);

  const value = useMemo(
    () => ({ status, topics, messages, connect, disconnect, publishCmd }),
    [status, topics, messages, connect, disconnect, publishCmd]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
