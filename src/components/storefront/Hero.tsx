"use client";

type HeroProps = {
  desktopVideoSrc?: string;
  mobileVideoSrc?: string;
};

export default function Hero({
  desktopVideoSrc = "/v2.mp4",
  mobileVideoSrc = "/video.mp4",
}: HeroProps) {
  return (
    <section className="relative h-screen max-h-[1080px] min-h-[600px] w-full select-none overflow-hidden bg-neutral-950" aria-label="Featured collection">
      <video className="absolute inset-0 hidden h-full w-full object-cover md:block" src={desktopVideoSrc} autoPlay loop muted playsInline preload="metadata" />
      <video className="absolute inset-0 block h-full w-full object-cover md:hidden" src={mobileVideoSrc} autoPlay loop muted playsInline preload="metadata" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/50 via-black/15 to-black/70" aria-hidden="true" />
      <div className="content-container relative z-10 flex h-full flex-col items-start justify-end px-6 pb-14 md:items-center md:pb-24 md:px-10 lg:pb-28">
        <div className="flex w-full max-w-5xl flex-col items-start space-y-5 md:items-center md:space-y-6 md:text-center">
          <h1 className="font-serif text-4xl font-extrabold uppercase leading-[0.98] tracking-[-0.02em] text-[#F5EFE6] drop-shadow-md sm:text-5xl md:text-7xl lg:text-[5.5rem]">
            What&apos;s Stopping You
            <span className="mt-1 block text-[#F5EFE6]/95 md:mt-2">To Wear KHOJ?</span>
          </h1>
          <div className="inline-flex items-center gap-3 pt-1 md:gap-4">
            <p className="font-serif text-[9px] uppercase tracking-[0.32em] text-[#F5EFE6]/90 sm:text-xs md:text-sm">
              Crafted For Those Who Wear Identity
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
