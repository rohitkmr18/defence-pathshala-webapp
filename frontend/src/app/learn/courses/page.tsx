import { notFound } from "next/navigation";
import Courses from "./Courses";
import { learnPilotOn } from "@/lib/learn/catalogue";
export const metadata = {
  title: "Learn | Defence Pathshala",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export default function Page() {
  if (!learnPilotOn()) notFound();
  return <Courses />;
}
