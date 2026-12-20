import { useQuery } from "@tanstack/react-query";
export async function api<T = any>(
  url: string,
  options: RequestInit = {},
): Promise<T> {
  const res = await fetch("/api" + url, {
    credentials: "include",
    ...options,
    headers:
      options.body instanceof FormData
        ? options.headers
        : { "Content-Type": "application/json", ...options.headers },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "No se ha podido conectar");
  return data;
}
export function useData<T = any>(name: string, enabled = true) {
  return useQuery<T>({
    queryKey: [name],
    queryFn: () => api<T>("/" + name),
    retry: 1,
    enabled,
  });
}
export type Service = {
  id: string;
  slug: string;
  title: string;
  description: string;
  scope: string[];
  benefit: string;
  image: string;
  illustrative: boolean;
  active: boolean;
};
export type Project = {
  id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  location: string;
  order: number;
  published: boolean;
  images: { url: string; alt: string }[];
};
