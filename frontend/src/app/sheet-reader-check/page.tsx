import SheetReader from "@/components/learn/SheetReader";
import GuestScienceLesson from "@/components/learn/GuestScienceLesson";
export default function Page() {
  return (
    <main className="mx-auto max-w-2xl p-4">
      <GuestScienceLesson base="" courses={[{ sku: "physics", title: "Physics" }, { sku: "chemistry", title: "Chemistry" }, { sku: "biology", title: "Biology" }]} />
      <SheetReader pages={[1, 2, 3].map((n) => `/learn/catalogue/physics/page-${n}.webp`)} title="Position, Distance and Displacement" />
    </main>
  );
}
