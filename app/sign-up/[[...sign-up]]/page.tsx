import { Suspense } from "react";
import MochiLoading from "@/components/MochiLoading";
import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <section className="flex justify-center py-14">
      <Suspense fallback={<MochiLoading label="로그인 화면을 준비하고 있어요" />}>
        <SignUp />
      </Suspense>
    </section>
  );
}
