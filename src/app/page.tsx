import Image from "next/image";
import { DemoRegistrationForm } from "@/components/DemoRegistrationForm";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4F7FA] px-4 py-8">
      <div className="w-full max-w-[680px] overflow-hidden rounded-2xl bg-[#FFFFFF] shadow-lg">
        <div className="w-full">
          <Image
            src="/images/banner-demo.png"
            alt="Circadia Việt Nam - Đăng ký tham gia Demo sản phẩm dược mỹ phẩm"
            width={1344}
            height={756}
            priority
            className="block h-auto w-full"
          />
        </div>

        <div className="p-6 sm:p-10">
          <DemoRegistrationForm />
        </div>
      </div>
    </main>
  );
}
