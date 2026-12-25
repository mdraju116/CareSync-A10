"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, LoaderCircle, PhoneOff, Video } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/providers/auth-provider";
import { requestAuth } from "@/lib/auth-client";
import { showToast } from "@/lib/toast";

const JitsiMeeting = dynamic(() => import("@jitsi/react-sdk").then((sdk) => sdk.JitsiMeeting), {
  ssr: false,
  loading: () => <div className="grid min-h-128 place-items-center rounded-xl border bg-muted/30"><LoaderCircle aria-label="Loading video meeting" className="size-8 animate-spin text-primary" /></div>,
});

type VideoAccess = { appId: string; roomName: string; token: string; isModerator: boolean; expiresAt: number };

export function VideoConsultation({ appointmentId, startOnOpen }: { appointmentId: string; startOnOpen: boolean }) {
  const { user } = useAuth();
  const [access, setAccess] = useState<VideoAccess | null>(null);
  const [loading, setLoading] = useState(true);
  const [ending, setEnding] = useState(false);
  const [confirmEndOpen, setConfirmEndOpen] = useState(false);
  const [ended, setEnded] = useState(false);
  const [left, setLeft] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const apiRef = useRef<unknown>(null);
  const endingRef = useRef(false);

  useEffect(() => {
    let active = true;
    async function loadAccess() {
      if (!user || (user.role !== "Operator" && user.role !== "User")) {
        setError("Only the appointment patient and assigned doctor can join this consultation.");
        setLoading(false);
        return;
      }
      const action = startOnOpen && user.role === "Operator" ? "start" : "access";
      const result = await requestAuth<VideoAccess>(`appointments/${appointmentId}/video/${action}`, { method: "POST" });
      if (!active) return;
      if (result.success) setAccess(result.data);
      else setError(result.message);
      setLoading(false);
    }
    void loadAccess();
    return () => { active = false; };
  }, [appointmentId, startOnOpen, user]);

  const endConsultation = useCallback(async () => {
    if (endingRef.current) return;
    endingRef.current = true;
    setEnding(true);
    const result = await requestAuth<{ endedAt: string }>(`appointments/${appointmentId}/video/end`, { method: "POST" });
    if (result.success) {
      setEnded(true);
      showToast("Video consultation ended for everyone.");
      const api = apiRef.current as { executeCommand?: (command: string) => void } | null;
      api?.executeCommand?.("hangup");
    } else {
      setError(result.message);
      endingRef.current = false;
      showToast(result.message, "error");
    }
    setEnding(false);
  }, [appointmentId]);

  const handleMeetingClose = useCallback(() => {
    if (user?.role === "Operator") {
      if (!endingRef.current && !ended) {
        setLeft(true);
        setConfirmEndOpen(true);
      }
    } else setLeft(true);
  }, [ended, user?.role]);

  const returnHref = user?.role === "Operator" ? "/dashboard/operator/my-patient" : "/dashboard/patient/appointments";

  return <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 sm:px-8 lg:px-10">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div><Badge className="gap-1.5" variant="secondary"><Video aria-hidden="true" className="size-3.5" />Online consultation</Badge><h1 className="mt-2 text-2xl font-semibold tracking-tight">Video visit</h1><p className="mt-1 text-sm text-muted-foreground">Your secure CareSync consultation is available only to the appointment participants.</p></div>
      <div className="flex gap-2"><Link className={buttonVariants({ variant: "outline", size: "sm" })} href={returnHref}><ArrowLeft aria-hidden="true" className="size-4" />Appointments</Link>{user?.role === "Operator" && access && !ended && <Button disabled={ending} onClick={() => setConfirmEndOpen(true)} size="sm" variant="destructive"><PhoneOff aria-hidden="true" className="size-4" />End Consultation</Button>}</div>
    </div>
    <Card>
      <CardHeader><CardTitle>{ended ? "Consultation ended" : left ? "You left the consultation" : loading ? "Preparing your consultation" : error ? "Unable to open consultation" : "CareSync video consultation"}</CardTitle><CardDescription>{ended ? "The doctor ended the meeting. This appointment’s video room is now closed." : left ? "You can return to your appointments and rejoin while the doctor’s consultation is still active." : error ? error : "Allow camera and microphone access when your browser asks."}</CardDescription></CardHeader>
      <CardContent>
        {loading && <div aria-busy="true" className="flex min-h-64 flex-col items-center justify-center gap-3 text-sm text-muted-foreground"><LoaderCircle aria-hidden="true" className="size-7 animate-spin text-primary" />Verifying appointment access…</div>}
        {!loading && error && <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive" role="alert">{error}</div>}
        {!loading && left && !ended && <p className="rounded-xl border bg-muted/40 p-4 text-sm">You left the meeting. Use your appointment card to join again if the doctor is still connected.</p>}
        {!loading && access && !ended && !left && <div className="overflow-hidden rounded-xl border bg-black">
          <JitsiMeeting
            domain={process.env.NEXT_PUBLIC_JAAS_DOMAIN || "8x8.vc"}
            roomName={`${access.appId}/${access.roomName}`}
            jwt={access.token}
            userInfo={{ displayName: user?.name || "CareSync participant", email: user?.email || "" }}
            configOverwrite={{
              prejoinPageEnabled: false,
              startWithAudioMuted: false,
              startWithVideoMuted: false,
              toolbarButtons: user?.role === "Operator"
                ? ["microphone", "camera", "chat", "participants-pane", "tileview"]
                : ["microphone", "camera", "chat", "participants-pane", "tileview", "hangup"],
            }}
            getIFrameRef={(iframe) => {
              iframe.style.width = "100%";
              iframe.style.height = "min(76vh, 860px)";
              iframe.style.border = "0";
            }}
            onApiReady={(api) => { apiRef.current = api; }}
            onReadyToClose={handleMeetingClose}
          />
        </div>}
        {!loading && ended && <Link className={buttonVariants({ className: "mt-2" })} href={returnHref}>Return to appointments</Link>}
      </CardContent>
    </Card>
    <Dialog open={confirmEndOpen} onOpenChange={(open) => { if (!ending) setConfirmEndOpen(open); }}>
      <DialogContent className="max-w-md">
        <DialogTitle>End this video consultation?</DialogTitle>
        <DialogDescription>Both participants will be disconnected, and the patient will not be able to rejoin this video room.</DialogDescription>
        <div className="mt-5 flex justify-end gap-2">
          <Button disabled={ending} onClick={() => setConfirmEndOpen(false)} variant="outline">Keep consultation open</Button>
          <Button disabled={ending} onClick={() => { setConfirmEndOpen(false); void endConsultation(); }} variant="destructive"><PhoneOff aria-hidden="true" className="size-4" />End for everyone</Button>
        </div>
      </DialogContent>
    </Dialog>
  </main>;
}
