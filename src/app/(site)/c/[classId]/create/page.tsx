import { Suspense } from "react";

import { db } from "@/lib/db";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/config/site";
import { LoadingScreen } from "@/components/skeletons/loading-screen";
import { CreateAssignment } from "@/components/server-components/CreateAssignment";

interface CreateAssignmentPageProps {
  params: Promise<{
    classId: string;
  }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ classId: string }>;
}) {
  const { classId } = await params;

  const classroom = await db.classRoom.findUnique({
    where: { id: classId },
    select: {
      title: true,
    },
  });

  return {
    title: SITE_TITLE.CREATE_ASSIGNMENT(
      classroom?.title || "Create Assignment"
    ),
    description: SITE_DESCRIPTION.CREATE_ASSIGNMENT,
  };
}

export default async function page({ params }: CreateAssignmentPageProps) {
  const { classId } = await params;

  return (
    <Suspense fallback={<LoadingScreen />}>
      <CreateAssignment classroomId={classId} />
    </Suspense>
  );
}
