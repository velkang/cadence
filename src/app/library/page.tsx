import { exercises } from "@bryllim/workout-guide";
import { exerciseDescription } from "@/lib/descriptions";
import { StationHeader, PlatformNav, DesktopNav } from "@/components/app-shell";
import { LibraryClient, type LibraryExercise } from "@/components/library-client";

export const dynamic = "force-static";

export const metadata = { title: "Exercise Index" };

export default function LibraryPage() {
  const libraryData: LibraryExercise[] = exercises.map((e) => ({
    id: e.id,
    slug: e.slug,
    name: e.name,
    primaryMuscle: e.primaryMuscle,
    secondaryMuscles: e.secondaryMuscles,
    equipment: e.equipment,
    exerciseType: e.exerciseType,
    description: exerciseDescription(e.slug),
  }));

  return (
    <>
      <StationHeader />
      <DesktopNav />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 pt-6 pb-32">
        <LibraryClient exercises={libraryData} />
      </main>
      <PlatformNav />
    </>
  );
}
