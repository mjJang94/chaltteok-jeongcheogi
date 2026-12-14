import { Suspense } from "react";
import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <section className="flex justify-center py-14">
      <Suspense fallback={null}>
        <SignUp />
      </Suspense>
    </section>
  );
}
