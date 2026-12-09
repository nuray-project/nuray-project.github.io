const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");

if (menuToggle && siteNav) {
  const closeMenu = () => {
    menuToggle.setAttribute("aria-expanded", "false");
    siteNav.classList.remove("is-open");
  };

  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    siteNav.classList.toggle("is-open", !isExpanded);
  });

  siteNav.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      closeMenu();
      menuToggle.focus();
    }
  });
}

document.querySelectorAll("[data-current-year]").forEach((element) => {
  element.textContent = String(new Date().getFullYear());
});

const milestoneButtons = [...document.querySelectorAll("[data-milestone]")];

if (milestoneButtons.length > 0) {
  const progressBar = document.querySelector("[data-progress]");
  const progressTrack = document.querySelector('[role="progressbar"]');
  const xpDisplay = document.querySelector("[data-xp]");
  const progressCaption = document.querySelector("[data-progress-caption]");
  const storageKey = "nuray-portfolio-explored-milestones-v1";
  const milestoneIds = new Set(milestoneButtons.map((button) => button.dataset.milestone));
  let exploredMilestones = [];

  try {
    const savedProgress = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (Array.isArray(savedProgress)) {
      exploredMilestones = [...new Set(savedProgress.filter((id) => milestoneIds.has(id)))];
    }
  } catch (error) {
    console.warn("Resume exploration progress could not be loaded from this browser.", error);
  }

  const updateMilestoneDisplay = () => {
    const count = exploredMilestones.length;
    const xp = milestoneButtons.reduce((total, button) => {
      return exploredMilestones.includes(button.dataset.milestone)
        ? total + Number(button.dataset.xpValue)
        : total;
    }, 0);

    if (xpDisplay) xpDisplay.textContent = String(xp);
    if (progressBar) progressBar.style.width = `${(count / milestoneButtons.length) * 100}%`;
    if (progressTrack) {
      progressTrack.setAttribute("aria-valuemax", String(milestoneButtons.length));
      progressTrack.setAttribute("aria-valuenow", String(count));
    }
    if (progressCaption) progressCaption.textContent = `${count} of ${milestoneButtons.length} cards explored`;

    milestoneButtons.forEach((button) => {
      const milestoneId = button.dataset.milestone;
      const isExplored = exploredMilestones.includes(milestoneId);
      button.setAttribute("aria-pressed", String(isExplored));
      const actionLabel = button.querySelector("[data-action-label]");
      if (actionLabel) actionLabel.textContent = isExplored ? "Explored" : "Explore this card";
      button.closest("[data-milestone-card]")?.classList.toggle("is-complete", isExplored);
      document.querySelector(`[data-badge="${milestoneId}"]`)?.classList.toggle("is-unlocked", isExplored);
    });
  };

  milestoneButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const milestoneId = button.dataset.milestone;
      if (!milestoneId) return;

      exploredMilestones = exploredMilestones.includes(milestoneId)
        ? exploredMilestones.filter((id) => id !== milestoneId)
        : [...exploredMilestones, milestoneId];

      try {
        localStorage.setItem(storageKey, JSON.stringify(exploredMilestones));
      } catch (error) {
        console.warn("Resume exploration progress could not be saved in this browser.", error);
      }

      updateMilestoneDisplay();
    });
  });

  updateMilestoneDisplay();
}
