"use client";
import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/lib/lang-context";

interface QueueUpdate {
  totalWaiting: number;
  estimatedWaitMinutes: number;
  lastEvent: "patient_joined" | "patient_called" | "patient_completed";
  calledQueueNumber?: number;
}

export function useQueueSSE(doctorId: number | null, userQueueNumber?: number | null) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useLang();
  const prevWaiting = useRef<number | null>(null);

  useEffect(() => {
    if (!doctorId) return;

    const base = "";
    const url = `${base}/api/queue/events/${doctorId}`;
    const es = new EventSource(url);

    es.addEventListener("queue-update", (e: MessageEvent) => {
      const data: QueueUpdate = JSON.parse(e.data);

      queryClient.setQueryData(["queue-status", doctorId], (old: Record<string, unknown> | undefined) => ({
        ...(old ?? {}),
        totalWaiting: data.totalWaiting,
        estimatedWaitMinutes: data.estimatedWaitMinutes,
      }));

      queryClient.invalidateQueries({ queryKey: ["queue-status", doctorId] });

      if (userQueueNumber != null && data.calledQueueNumber != null) {
        const ahead = userQueueNumber - data.calledQueueNumber - 1;
        if (ahead === 0) {
          toast({ title: t("youreNext"), description: `#${userQueueNumber}` });
        } else if (ahead > 0 && prevWaiting.current !== null && data.totalWaiting < prevWaiting.current) {
          toast({ title: t("queueUpdate"), description: `${t("positionUpdate")}${ahead + 1}` });
        }
      }

      prevWaiting.current = data.totalWaiting;
    });

    es.onerror = () => {
      es.close();
    };

    return () => { es.close(); };
  }, [doctorId, userQueueNumber, queryClient, toast, t]);
}
