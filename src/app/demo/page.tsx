// "Analyze one signing video" (upload, Sign → text and the mock face / face + hands
// steps) is turned off. Uncomment this import and <DemoPipeline /> below to bring it back.
// import { DemoPipeline } from "@/components/DemoPipeline";
import GgdnDemo from "@/components/ggdn/GgdnDemo";

export default function DemoPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      {/* <DemoPipeline /> */}
      <GgdnDemo />
    </main>
  );
}
