import { Suspense } from "react";
import MochiLoading from "@/components/MochiLoading";
import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <section className="flex justify-center py-14">
      <Suspense fallback={<MochiLoading label="로그인 화면을 준비하고 있어요" />}>
        <SignIn />
      </Suspense>
    </section>
  );
}
