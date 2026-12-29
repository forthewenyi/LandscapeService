document.documentElement.classList.add("js-enabled");

const PHONE_DIGITS = "15127920697";
const PHONE_DISPLAY = "512 792 0697";

const header = document.querySelector("[data-header]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const nav = document.querySelector("[data-nav]");
const revealItems = document.querySelectorAll(".reveal");
const filterButtons = document.querySelectorAll("[data-filter]");
const serviceFilterLinks = document.querySelectorAll("[data-service-filter]");
const projectCards = document.querySelectorAll("[data-category]");
const featuredProjects = document.querySelector("[data-featured-projects]");
const projectGridKicker = document.querySelector("[data-project-grid-kicker]");
const projectGridTitle = document.querySelector("[data-project-grid-title]");
const projectGridSummary = document.querySelector("[data-project-grid-summary]");
const compareWidgets = document.querySelectorAll("[data-compare]");
const quoteForm = document.querySelector("[data-quote-form]");
const quoteSection = quoteForm?.closest("section");
const formStatus = document.querySelector("[data-form-status]");
const mobileContactBar = document.querySelector("[data-mobile-contact-bar]");
const contactTrigger = document.querySelector("[data-contact-trigger]");

if (mobileContactBar) document.body.classList.add("has-mobile-contact-bar");

const setHeaderState = () => {
  header?.classList.toggle("is-scrolled", window.scrollY > 12);
};

setHeaderState();
window.addEventListener("scroll", setHeaderState, { passive: true });

const setMobileContactBarState = () => {
  if (!mobileContactBar || !contactTrigger) return;
  const triggerBottom = contactTrigger.getBoundingClientRect().bottom;
  const headerHeight = header?.getBoundingClientRect().height || 0;
  const revealThreshold = Math.max(headerHeight, window.innerHeight * 0.2);
  const inQuote = quoteSection && quoteSection.getBoundingClientRect().top < window.innerHeight;
  mobileContactBar.classList.toggle("is-visible", triggerBottom <= revealThreshold && !inQuote);
};

setMobileContactBarState();
window.addEventListener("scroll", setMobileContactBarState, { passive: true });
window.addEventListener("resize", setMobileContactBarState);

const setMenuState = (isOpen) => {
  menuToggle?.setAttribute("aria-expanded", String(isOpen));
  menuToggle?.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  if (menuToggle) menuToggle.textContent = isOpen ? "Close" : "Menu";
  nav?.classList.toggle("is-open", isOpen);
  document.body.classList.toggle("menu-open", isOpen);
};

menuToggle?.addEventListener("click", () => {
  setMenuState(menuToggle.getAttribute("aria-expanded") !== "true");
});

nav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    setMenuState(false);
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle?.getAttribute("aria-expanded") === "true") {
    setMenuState(false);
    menuToggle.focus();
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 820 && menuToggle?.getAttribute("aria-expanded") === "true") {
    setMenuState(false);
  }
});

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.14 }
  );

  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min((index % 5) * 60, 240)}ms`;
    revealObserver.observe(item);
  });
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const setProjectFilter = (filter) => {
  filterButtons.forEach((button) => {
    const isSelected = button.dataset.filter === filter;
    button.classList.toggle("is-active", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });

  projectCards.forEach((card) => {
    const categories = card.dataset.category.split(/\s+/);
    const shouldShow = filter === "all" || categories.includes(filter);
    card.classList.toggle("is-filtered-out", !shouldShow);
    card.hidden = !shouldShow;
  });

  if (featuredProjects) {
    const hasVisibleFeaturedProject = [...featuredProjects.querySelectorAll("[data-category]")].some(
      (project) => !project.hidden
    );
    featuredProjects.hidden = !hasVisibleFeaturedProject;
  }

  const selectedButton = [...filterButtons].find((button) => button.dataset.filter === filter);
  const selectedLabel = selectedButton?.textContent.trim() || "Projects";
  if (projectGridKicker && projectGridTitle && projectGridSummary) {
    const showingAll = filter === "all";
    const visibleCount = [...projectCards].filter((card) => !card.hidden).length;
    projectGridKicker.textContent = showingAll ? "More project work" : "Filtered by service";
    projectGridTitle.textContent = showingAll ? "Find a project like yours." : `${selectedLabel} work.`;
    projectGridSummary.textContent = showingAll
      ? "Choose a service above to narrow the gallery."
      : `${visibleCount} ${visibleCount === 1 ? "project" : "projects"} shown.`;
  }
};

const requestedFilter = new URLSearchParams(window.location.search).get("filter");
if (requestedFilter && [...filterButtons].some((button) => button.dataset.filter === requestedFilter)) {
  setProjectFilter(requestedFilter);
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    setProjectFilter(filter);
    const nextUrl = new URL(window.location.href);
    if (filter === "all") nextUrl.searchParams.delete("filter");
    else nextUrl.searchParams.set("filter", filter);
    window.history.replaceState({}, "", nextUrl);
  });
});

serviceFilterLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    setProjectFilter(link.dataset.serviceFilter);
    document.querySelector("#projects")?.scrollIntoView({ behavior: "smooth" });
  });
});

compareWidgets.forEach((widget) => {
  const range = widget.querySelector("[data-compare-range]");
  range?.addEventListener("input", (event) => {
    widget.style.setProperty("--compare-position", `${event.target.value}%`);
  });
});

const cropPreviewParams = new URLSearchParams(window.location.search);
const cropFrames = [...document.querySelectorAll(".story-senior-photo, .story-crew-photo")];
const localCropHost = window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost";
const cropPreviewEnabled =
  localCropHost && (cropPreviewParams.get("preview") === "photo-crop" || cropPreviewParams.has("crop"));

if (cropPreviewEnabled && cropFrames.length) {
  document.body.classList.add("photo-crop-mode");

  const toolbar = document.createElement("aside");
  toolbar.className = "photo-crop-toolbar";
  toolbar.innerHTML = "<strong>Photo positioning mode</strong><span>Drag a photo up or down. When you are happy, tell me: save these crops.</span>";
  document.body.append(toolbar);

  const savedPositions = (cropPreviewParams.get("crop") || "")
    .split(",")
    .map((value) => Number.parseFloat(value));

  const clampPosition = (value) => Math.min(100, Math.max(0, value));

  const savePositionsToUrl = () => {
    const nextUrl = new URL(window.location.href);
    nextUrl.searchParams.set(
      "crop",
      cropFrames.map((frame) => Number(frame.dataset.cropPosition || 50).toFixed(1)).join(",")
    );
    window.history.replaceState({}, "", nextUrl);
  };

  cropFrames.forEach((frame, index) => {
    const image = frame.querySelector("img");
    if (!image) return;

    const computedPosition = Number.parseFloat(getComputedStyle(image).objectPosition.split(/\s+/)[1]);
    const startingPosition = Number.isFinite(savedPositions[index])
      ? savedPositions[index]
      : Number.isFinite(computedPosition)
        ? computedPosition
        : 50;
    const label = document.createElement("span");
    label.className = "photo-crop-label";
    frame.append(label);
    frame.tabIndex = 0;
    frame.setAttribute("role", "application");
    frame.setAttribute("aria-label", `Reposition photo ${index + 1}. Drag vertically or use the arrow keys.`);
    image.draggable = false;

    const setCropPosition = (value) => {
      const position = clampPosition(value);
      frame.dataset.cropPosition = position.toFixed(1);
      image.style.objectPosition = `50% ${position}%`;
      label.textContent = `Drag ↑↓ · ${Math.round(position)}%`;
    };

    setCropPosition(startingPosition);

    let isDragging = false;
    let pointerStart = 0;
    let positionStart = startingPosition;

    frame.addEventListener("pointerdown", (event) => {
      isDragging = true;
      pointerStart = event.clientY;
      positionStart = Number(frame.dataset.cropPosition);
      frame.classList.add("is-dragging");
      frame.setPointerCapture(event.pointerId);
      event.preventDefault();
    });

    frame.addEventListener("pointermove", (event) => {
      if (!isDragging) return;
      const movement = ((event.clientY - pointerStart) / frame.clientHeight) * 100;
      setCropPosition(positionStart - movement);
    });

    const endDrag = (event) => {
      if (!isDragging) return;
      isDragging = false;
      frame.classList.remove("is-dragging");
      if (frame.hasPointerCapture(event.pointerId)) frame.releasePointerCapture(event.pointerId);
      savePositionsToUrl();
    };

    frame.addEventListener("pointerup", endDrag);
    frame.addEventListener("pointercancel", endDrag);
    frame.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
      event.preventDefault();
      const direction = event.key === "ArrowUp" ? 1 : -1;
      setCropPosition(Number(frame.dataset.cropPosition) + direction * 2);
      savePositionsToUrl();
    });
  });

  if (!cropPreviewParams.has("crop")) savePositionsToUrl();
}

if (quoteForm) {
  const fields = ["name", "location", "service"].map((key) => {
    const input = quoteForm.querySelector(`[name="${key}"]`);
    const error = document.createElement("span");
    error.className = "quote-error";
    error.id = `quote-${key}-error`;
    error.hidden = true;
    error.setAttribute("role", "alert");
    if (key === "service") {
      quoteForm.querySelector("#service-options-help").after(error);
    } else {
      input.closest("label").after(error);
    }
    input.setAttribute("aria-describedby", error.id);
    return { input, error };
  });

  const sentence = (text) => /[.!?…]$/.test(text) ? text : text + ".";
  const updateQuote = (validate = false) => {
    const data = new FormData(quoteForm);
    const name = data.get("name").trim();
    const location = data.get("location").trim();
    const details = data.get("details").trim();
    const selected = data.getAll("service");
    const errors = [
      !name && "Enter your name.",
      !location && "Enter the property ZIP or address.",
      !selected.length && "Choose at least one service."
    ];
    formStatus.textContent = "";
    fields.forEach(({ input, error }, index) => {
      const show = Boolean(errors[index] && (validate || !error.hidden));
      error.hidden = !show;
      error.textContent = show ? errors[index] : "";
      input.setAttribute("aria-invalid", String(show));
    });

    const missing = errors.findIndex(Boolean);
    if (missing !== -1 || !validate) {
      if (validate) fields[missing].input.focus();
      return "";
    }

    const services = selected.filter((service) => service !== "other");
    const summary = new Intl.ListFormat("en").format(services);
    const zip = /^\d{5}(-\d{4})?$/.test(location);
    const message = [
      sentence(`Hi, my name is ${name}`),
      summary ? `I’d like a quote for ${summary}.` : "I’d like a quote for my property.",
      selected.includes("other") && (summary
        ? "I’d also like help with another service."
        : "Could you help me decide what’s needed?"),
      sentence(`My property is ${zip ? "in" : "at"} ${location}`),
      details && sentence(details),
      "I’ll attach a few photos."
    ].filter(Boolean).join(" ");
    return message;
  };

  quoteForm.addEventListener("input", () => updateQuote());
  window.addEventListener("pageshow", () => updateQuote());
  quoteForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const message = updateQuote(true);
    if (!message) return;
    formStatus.textContent = `If Messages doesn’t open, call or text ${PHONE_DISPLAY}.`;
    window.location.href = `sms:+${PHONE_DIGITS}?body=${encodeURIComponent(message)}`;
  });
}
