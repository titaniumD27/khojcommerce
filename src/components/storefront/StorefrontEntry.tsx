// "use client";

// import { useEffect, useState } from "react";

// export default function StorefrontEntry({ children }: { children: React.ReactNode }) {
//   const [isExiting, setIsExiting] = useState(false);
//   const [isHidden, setIsHidden] = useState<boolean>(() => {
//     if (typeof window === "undefined") return true;
//     try { return sessionStorage.getItem("khoj_intro_shown") === "true"; } catch { return true; }
//   });

//   const HOLD_DURATION = 1200;
//   const EXIT_DURATION = 4500;

//   useEffect(() => {
//     if (isHidden) return;
//     document.body.style.overflow = "hidden";

//     let startTimeout: ReturnType<typeof setTimeout>;
//     let exitTimeout: ReturnType<typeof setTimeout>;

//     const startIntro = () => {
//       startTimeout = setTimeout(() => {
//         try { sessionStorage.setItem("khoj_intro_shown", "true"); } catch { /* ignore */ }
//         setIsExiting(true);
//         document.body.style.overflow = "";
//         exitTimeout = setTimeout(() => setIsHidden(true), EXIT_DURATION);
//       }, HOLD_DURATION);
//     };

//     if (document.readyState === "complete") startIntro();
//     else window.addEventListener("load", startIntro, { once: true });

//     return () => {
//       document.body.style.overflow = "";
//       clearTimeout(startTimeout);
//       clearTimeout(exitTimeout);
//       window.removeEventListener("load", startIntro);
//     };
//   }, [isHidden]);

//   return (
//     <>
//       {children}
//       {!isHidden && (
//         <div
//           style={{
//             transform: isExiting ? "translate3d(0, -100%, 0)" : "translate3d(0, 0, 0)",
//             transitionProperty: "transform",
//             transitionDuration: `${EXIT_DURATION}ms`,
//             transitionTimingFunction: "cubic-bezier(0.76, 0, 0.24, 1)",
//           }}
//           className="fixed inset-0 z-[99999] overflow-hidden bg-[#F7E7CE] shadow-[0_25px_60px_rgba(0,0,0,0.45)] will-change-transform"
//         >
//           <picture
//             style={{
//               transform: isExiting ? "translate3d(0, 12%, 0) scale(1.04)" : "translate3d(0, 0, 0) scale(1)",
//               transitionProperty: "transform",
//               transitionDuration: `${EXIT_DURATION}ms`,
//               transitionTimingFunction: "cubic-bezier(0.76, 0, 0.24, 1)",
//             }}
//             className="absolute inset-0 block h-full w-full will-change-transform"
//           >
//             <source media="(max-width: 767px)" srcSet="/mobileposter.png" />
//             <img src="/pcposter1.png" alt="KHOJ fashion collection" className="h-full w-full object-cover" />
//           </picture>
//           <div className="absolute inset-0 bg-black/15" />
//           <div
//             style={{
//               opacity: isExiting ? 0.65 : 1,
//               transform: isExiting ? "translate3d(0, -24px, 0)" : "translate3d(0, 0, 0)",
//               transitionProperty: "opacity, transform",
//               transitionDuration: `${EXIT_DURATION * 0.8}ms`,
//               transitionTimingFunction: "ease-out",
//             }}
//             className="absolute inset-0 flex flex-col justify-between p-6 text-white sm:p-10 md:p-14"
//           >
//             <div className="flex items-start justify-between">
//               <p className="text-xs font-semibold tracking-[0.35em] md:text-sm">KHOJ</p>
//               <p className="text-[9px] tracking-[0.2em] md:text-xs">EST. 2025</p>
//             </div>
//             <div className="max-w-3xl">
//               <p className="mb-3 text-[10px] font-medium tracking-[0.3em] md:mb-5 md:text-xs">DISCOVER YOUR STYLE</p>
//               <h1 className="font-serif text-5xl font-bold leading-[0.95] tracking-tight text-[#4B0A14] sm:text-7xl md:text-8xl lg:text-9xl">
//                 FIND<br />YOUR<br />OWN.
//               </h1>
//               <p className="mt-5 max-w-[220px] text-xs leading-relaxed tracking-wide md:mt-7 md:text-sm">
//                 A different perspective on everyday fashion.
//               </p>
//             </div>
//             <div className="flex items-end justify-between border-b border-white/20 pb-3 text-[#4B0A14]">
//               <p className="text-[9px] tracking-[0.25em] md:text-xs">CLOTHING • CULTURE • IDENTITY</p>
//               <p className="text-[9px] tracking-[0.2em] md:text-xs">WELCOME TO KHOJ</p>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// }



"use client";

import { useEffect, useState } from "react";

const HOLD_DURATION = 1200;
const EXIT_DURATION = 4500;

export default function StorefrontEntry({
  children,
}: {
  children: React.ReactNode;
}) {
  // This must be the same during server rendering and first browser rendering.
  const [isHidden, setIsHidden] = useState(true);
  const [isExiting, setIsExiting] = useState(false);

  /*
   * Check sessionStorage only after hydration.
   * Reading window/sessionStorage inside the initial useState caused
   * the server and browser to render different HTML.
   */
  useEffect(() => {
    let alreadyShown = false;

    try {
      alreadyShown =
        sessionStorage.getItem("khoj_intro_shown") === "true";
    } catch {
      // If storage is unavailable, do not show the intro.
      alreadyShown = true;
    }

    if (!alreadyShown) {
      setIsHidden(false);
    }
  }, []);

  /*
   * Run the intro animation after the browser has safely hydrated.
   */
  useEffect(() => {
    if (isHidden) return;

    document.body.style.overflow = "hidden";

    let startTimeout: ReturnType<typeof setTimeout>;
    let exitTimeout: ReturnType<typeof setTimeout>;

    const startIntro = () => {
      startTimeout = setTimeout(() => {
        try {
          sessionStorage.setItem("khoj_intro_shown", "true");
        } catch {
          // Ignore storage errors.
        }

        setIsExiting(true);
        document.body.style.overflow = "";

        exitTimeout = setTimeout(() => {
          setIsHidden(true);
        }, EXIT_DURATION);
      }, HOLD_DURATION);
    };

    if (document.readyState === "complete") {
      startIntro();
    } else {
      window.addEventListener("load", startIntro, { once: true });
    }

    return () => {
      document.body.style.overflow = "";
      clearTimeout(startTimeout);
      clearTimeout(exitTimeout);
      window.removeEventListener("load", startIntro);
    };
  }, [isHidden]);

  return (
    <>
      {children}

      {!isHidden && (
        <div
          style={{
            transform: isExiting
              ? "translate3d(0, -100%, 0)"
              : "translate3d(0, 0, 0)",
            transitionProperty: "transform",
            transitionDuration: `${EXIT_DURATION}ms`,
            transitionTimingFunction: "cubic-bezier(0.76, 0, 0.24, 1)",
          }}
          className="fixed inset-0 z-[99999] overflow-hidden bg-[#F7E7CE] shadow-[0_25px_60px_rgba(0,0,0,0.45)] will-change-transform"
        >
          <picture
            style={{
              transform: isExiting
                ? "translate3d(0, 12%, 0) scale(1.04)"
                : "translate3d(0, 0, 0) scale(1)",
              transitionProperty: "transform",
              transitionDuration: `${EXIT_DURATION}ms`,
              transitionTimingFunction: "cubic-bezier(0.76, 0, 0.24, 1)",
            }}
            className="absolute inset-0 block h-full w-full will-change-transform"
          >
            <source
              media="(max-width: 767px)"
              srcSet="/mobileposter.png"
            />

            <img
              src="/pcposter1.png"
              alt="KHOJ fashion collection"
              className="h-full w-full object-cover"
            />
          </picture>

          <div className="absolute inset-0 bg-black/15" />

          <div
            style={{
              opacity: isExiting ? 0.65 : 1,
              transform: isExiting
                ? "translate3d(0, -24px, 0)"
                : "translate3d(0, 0, 0)",
              transitionProperty: "opacity, transform",
              transitionDuration: `${EXIT_DURATION * 0.8}ms`,
              transitionTimingFunction: "ease-out",
            }}
            className="absolute inset-0 flex flex-col justify-between p-6 text-white sm:p-10 md:p-14"
          >
            <div className="flex items-start justify-between">
              <p className="text-xs font-semibold tracking-[0.35em] md:text-sm">
                KHOJ
              </p>

              <p className="text-[9px] tracking-[0.2em] md:text-xs">
                EST. 2025
              </p>
            </div>

            <div className="max-w-3xl">
              <p className="mb-3 text-[10px] font-medium tracking-[0.3em] md:mb-5 md:text-xs">
                DISCOVER YOUR STYLE
              </p>

              <h1 className="font-serif text-5xl font-bold leading-[0.95] tracking-tight text-[#4B0A14] sm:text-7xl md:text-8xl lg:text-9xl">
                FIND
                <br />
                YOUR
                <br />
                OWN.
              </h1>

              <p className="mt-5 max-w-[220px] text-xs leading-relaxed tracking-wide md:mt-7 md:text-sm">
                A different perspective on everyday fashion.
              </p>
            </div>

            <div className="flex items-end justify-between border-b border-white/20 pb-3 text-[#4B0A14]">
              <p className="text-[9px] tracking-[0.25em] md:text-xs">
                CLOTHING • CULTURE • IDENTITY
              </p>

              <p className="text-[9px] tracking-[0.2em] md:text-xs">
                WELCOME TO KHOJ
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}