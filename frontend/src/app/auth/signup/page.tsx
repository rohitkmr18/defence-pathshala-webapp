import LearnerSignIn, { type SignInSearch } from "@/components/auth/LearnerSignIn";

export default function Page({ searchParams }: { searchParams: SignInSearch }) {
  return <LearnerSignIn searchParams={searchParams} mode="signup" />;
}
