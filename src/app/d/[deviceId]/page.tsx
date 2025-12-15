import { redirect } from "next/navigation";

export default async function DevicePage(
  { params }: { params: Promise<{ deviceId: string }> }
) {
  void params;
  redirect("/maintenance");
}
