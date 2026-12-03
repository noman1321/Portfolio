export function initAnimations() {
  if (typeof window === "undefined") return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const reveal = () => {
    document.querySelectorAll<HTMLElement>(".reveal").forEach((el, index) => {
      el.style.animationDelay = `${index * 80}ms`;
      el.classList.add("is-visible");
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", reveal);
  } else {
    reveal();
  }

  initScrollProgress();

  if (reduced) {
    document.querySelectorAll<HTMLElement>(".scroll-in, .footer-mark").forEach((el) => {
      el.classList.add("is-in");
    });
    return;
  }

  initScrollIns();
  initCounters();
  initMagnetic();

  import("gsap")
    .then(({ gsap }) =>
      import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => {
        gsap.registerPlugin(ScrollTrigger);
        initProjectStack(gsap);
      })
    )
    .catch(() => undefined);
}

function initScrollIns() {
  const items = document.querySelectorAll<HTMLElement>(".scroll-in, .footer-mark");
  if (!items.length) return;

  const show = (el: HTMLElement) => el.classList.add("is-in");

  if (!("IntersectionObserver" in window)) {
    items.forEach(show);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        show(entry.target as HTMLElement);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
  );

  items.forEach((el) => observer.observe(el));
}

function initCounters() {
  document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
    const target = Number(el.dataset.count);
    if (Number.isNaN(target)) return;
    const pad = Number(el.dataset.pad || 0);
    const duration = 1100;
    let started = false;

    const run = () => {
      if (started) return;
      started = true;
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const next = Math.round(target * eased);
        el.textContent = pad > 0 ? String(next).padStart(pad, "0") : String(next);
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    if (!("IntersectionObserver" in window)) {
      run();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          run();
          observer.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
  });
}

function initProjectStack(gsap: { to: Function; utils: { toArray: Function } }) {
  const items = gsap.utils.toArray<HTMLElement>(".project-stack-item");
  if (items.length < 2) return;

  items.forEach((item, index) => {
    const rest = items.length - index - 1;
    if (rest <= 0) return;
    gsap.to(item, {
      scale: Math.max(0.92, 1 - rest * 0.03),
      filter: "brightness(0.78)",
      ease: "none",
      scrollTrigger: {
        trigger: items[index + 1],
        start: "top 82%",
        end: "top 32%",
        scrub: true,
      },
    });
  });
}

function initScrollProgress() {
  const bar = document.getElementById("scroll-progress");
  if (!bar) return;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const value = max > 0 ? (window.scrollY / max) * 100 : 0;
    bar.style.width = `${value}%`;
  };
  update();
  window.addEventListener("scroll", update, { passive: true });
}

function initMagnetic() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
    el.addEventListener("pointermove", (event) => {
      const box = el.getBoundingClientRect();
      const x = event.clientX - box.left - box.width / 2;
      const y = event.clientY - box.top - box.height / 2;
      el.style.transform = `translate(${x * 0.16}px, ${y * 0.16}px)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transform = "";
    });
  });
}
