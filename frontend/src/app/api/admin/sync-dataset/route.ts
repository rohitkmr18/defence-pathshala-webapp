import { proxyDatasetRequest } from "@/lib/admin-dataset-proxy";

export async function POST(request: Request) {
  return proxyDatasetRequest(request, "sync-dataset");
}
