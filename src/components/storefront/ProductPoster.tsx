import Link from "next/link";

const MOBILE_POSTER = "/poste.jpg";
const LANDSCAPE_POSTER = "/postee.png";

export default function ProductPoster({ productHref = "/products/winter-drop-puffer-jacket" }: { productHref?: string }) {
  return (
    <section className="relative m-0 w-full select-none overflow-hidden bg-neutral-950" aria-label="Our Winter Drop">
      <style>{`
        @keyframes smoothCyanDrift { 0%{transform:translate3d(-2px,-1px,0);opacity:.45} 25%{transform:translate3d(2.5px,-1.5px,0);opacity:.68} 50%{transform:translate3d(-3px,1.5px,0);opacity:.52} 75%{transform:translate3d(1.5px,2px,0);opacity:.65} 100%{transform:translate3d(-2px,-1px,0);opacity:.45} }
        @keyframes smoothCrimsonDrift { 0%{transform:translate3d(2px,1px,0);opacity:.45} 25%{transform:translate3d(-2.5px,1.5px,0);opacity:.65} 50%{transform:translate3d(3px,-1.5px,0);opacity:.52} 75%{transform:translate3d(-1.5px,-2px,0);opacity:.68} 100%{transform:translate3d(2px,1px,0);opacity:.45} }
        @keyframes smoothCoreFloat { 0%,100%{transform:translate3d(0,0,0);clip-path:inset(0 0 0 0)} 33%{transform:translate3d(-1.5px,0.5px,0);clip-path:inset(6% 0 12% 0)} 66%{transform:translate3d(1.5px,-0.5px,0);clip-path:inset(12% 0 6% 0)} }
        .spiderverse-glitch { position:relative; display:inline-block; isolation:isolate; }
        .spiderverse-glitch::before,.spiderverse-glitch::after { content:attr(data-text); position:absolute; inset:0; pointer-events:none; font:inherit; letter-spacing:inherit; line-height:inherit; will-change:transform,opacity; }
        .spiderverse-glitch::before { color:#00f0ff; z-index:-1; animation:smoothCyanDrift 3.6s ease-in-out infinite; }
        .spiderverse-glitch::after { color:#ff1e56; z-index:-1; animation:smoothCrimsonDrift 3.6s ease-in-out infinite; }
        .spiderverse-glitch-core { display:inline-block; will-change:transform,clip-path; animation:smoothCoreFloat 4.8s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .spiderverse-glitch::before,.spiderverse-glitch::after,.spiderverse-glitch-core { animation:none !important; opacity:0 !important; clip-path:none !important; } }
      `}</style>
      <picture className="m-0 block w-full p-0">
        <source media="(min-width: 768px) and (orientation: landscape)" srcSet={LANDSCAPE_POSTER} />
        <source media="(max-width: 767px)" srcSet={MOBILE_POSTER} />
        <img src={LANDSCAPE_POSTER} alt="KHOJ clothing collection poster" loading="lazy" decoding="async" className="m-0 block h-auto w-full rounded-none border-0 object-cover object-center p-0 md:h-[620px] lg:h-[680px]" />
      </picture>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/30 to-black/20" aria-hidden="true" />
      <div className="content-container absolute inset-0 z-10 flex flex-col justify-end px-6 pb-10 md:items-center md:justify-center md:pb-0 md:px-10">
        <div className="flex max-w-3xl flex-col items-start space-y-5 md:items-center md:text-center">
          <h2 data-text="Our Winter Drop" className="spiderverse-glitch font-serif text-4xl font-extrabold uppercase tracking-tight text-[#F7E7CE] sm:text-5xl md:text-6xl">
            <span className="spiderverse-glitch-core">Our Winter Drop</span>
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-white/85 md:text-base">
            Heavy layers, warm fabrics and bold silhouettes — crafted for the season, made to be worn your way.
          </p>
          <Link href={productHref} className="inline-flex items-center justify-center bg-[#800020] px-8 py-3.5 font-serif text-xs font-semibold uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:bg-[#660019]">
            Shop The Drop
          </Link>
        </div>
      </div>
    </section>
  );
}
