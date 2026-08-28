import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/identity";
import { StationHeader } from "@/components/app-shell";
import { AuthForm } from "@/components/auth-form";
import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata = { title: "Sign In" };

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect("/");

  return (
    <>
      <StationHeader />
      <main className="mx-auto w-full max-w-md flex-1 px-5 pt-10 pb-32">
        <div className="border border-hairline bg-card">
          <div className="border-b border-hairline px-5 py-4">
            <h1 className="expanded text-2xl font-extrabold uppercase tracking-tight">Account</h1>
            <p className="label-mono mt-1 text-ink-2">
              Sign in or create an account to start training
            </p>
          </div>
          <div className="p-5">
            <AuthForm />
          </div>
        </div>
        <p className="label-mono mt-6 text-center text-ink-2">
          <Link href="/attribution" className="underline decoration-hairline-strong underline-offset-4">
            Exercise artwork — CC BY-SA 4.0
          </Link>
        </p>
      </main>
    </>
  );
}
