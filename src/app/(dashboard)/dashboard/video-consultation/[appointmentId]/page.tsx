import { VideoConsultation } from "@/features/appointments/video-consultation";

export default async function VideoConsultationPage({
  params,
  searchParams,
}: {
  params: Promise<{ appointmentId: string }>;
  searchParams: Promise<{ start?: string | string[] }>;
}) {
  const [{ appointmentId }, query] = await Promise.all([params, searchParams]);
  return <VideoConsultation appointmentId={appointmentId} startOnOpen={query.start === "1"} />;
}
