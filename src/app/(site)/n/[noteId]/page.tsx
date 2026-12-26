import { Suspense } from "react";

import { db } from "@/lib/db";
import { Note } from "@/components/server-components/Note";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/config/site";
import { LoadingScreen } from "@/components/skeletons/loading-screen";

export const revalidate = 0;
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

interface NotePageProps {
  params: Promise<{
    noteId: string;
  }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ noteId: string }>;
}) {
  const { noteId } = await params;

  const note = await db.note.findUnique({
    where: { id: noteId },
    select: {
      title: true,
    },
  });

  return {
    title: SITE_TITLE.NOTE(note?.title || "Note"),
    description: SITE_DESCRIPTION.NOTE(note?.title || "Note"),
  };
}

export default async function page({ params }: NotePageProps) {
  const { noteId } = await params;

  return (
    <Suspense fallback={<LoadingScreen />}>
      <Note noteId={noteId} />
    </Suspense>
  );
}
