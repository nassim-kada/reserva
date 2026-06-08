import type { Response } from "express";

interface SseClient {
  res: Response;
  doctorId: string;
}

const clients = new Map<string, Set<SseClient>>();

export function addSseClient(doctorId: string, res: Response): SseClient {
  const client: SseClient = { res, doctorId };
  if (!clients.has(doctorId)) clients.set(doctorId, new Set());
  clients.get(doctorId)!.add(client);
  return client;
}

export function removeSseClient(client: SseClient) {
  clients.get(client.doctorId)?.delete(client);
}

export function emitQueueUpdate(doctorId: string, payload: object) {
  const group = clients.get(doctorId);
  if (!group) return;
  const data = JSON.stringify(payload);
  for (const client of group) {
    try {
      client.res.write(`event: queue-update\ndata: ${data}\n\n`);
    } catch {
    }
  }
}
