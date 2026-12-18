import { notFound } from "next/navigation";
import Courses from "./Courses";
export const metadata = {
  title: "My courses | Defence Pathshala",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export default function Page() {
  if (
    process.env.NEXT_PUBLIC_LEARN_PILOT !== "1" ||
    process.env.VERCEL_ENV === "production"
  )
    notFound();
  return <Courses />;
}
