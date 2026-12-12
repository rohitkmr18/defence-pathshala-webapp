import { proxyDatasetRequest } from "@/lib/admin-dataset-proxy";

export async function GET(request: Request) {
  return proxyDatasetRequest(request, "sync-stats");
}
