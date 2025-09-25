import MQTTProvider from "@/components/MQTTProvider";
import DashboardInner from "./DashboardInner";

export default async function DevicePage(
  { params }: { params: Promise<{ deviceId: string }> }
) {
  const { deviceId } = await params; // ✅ новый способ
  return (
    <MQTTProvider>
      <DashboardInner deviceId={decodeURIComponent(deviceId)} />
    </MQTTProvider>
  );
}
