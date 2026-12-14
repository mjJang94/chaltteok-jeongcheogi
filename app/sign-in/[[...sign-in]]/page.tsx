import { Suspense } from "react";
import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <section className="flex justify-center py-14">
      <Suspense fallback={null}>
        <SignIn />
      </Suspense>
    </section>
  );
}
