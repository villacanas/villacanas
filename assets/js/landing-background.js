(() => {
  const root = document.documentElement;
  const links = Array.from(document.querySelectorAll(".landing-section-link"));
  const intro = document.querySelector(".landing-intro");
  if (intro && links.length > 0) {
    root.classList.add("landing-home");
    window.scrollTo(0, 0);
  }

  let hoveredLink = null;
  let focusedLink = null;
  let selectedLink = null;
  let wheelLocked = false;
  let lastWheelDirection = 0;
  let wheelUnlockTimer;

  const updateSelection = () => {
    const activeLink = hoveredLink || focusedLink || selectedLink;
    if (intro) {
      intro.classList.toggle("has-scroll-selection", selectedLink !== null);
      links.forEach((link) => {
        link.classList.toggle("is-active", link === activeLink);
      });
    }

  };

  const moveSelection = (direction) => {
    const currentIndex = selectedLink ? links.indexOf(selectedLink) : -1;
    const nextIndex = currentIndex + direction;

    if (nextIndex < -1 || nextIndex >= links.length) {
      return false;
    }

    hoveredLink = null;
    focusedLink = null;
    selectedLink = nextIndex === -1 ? null : links[nextIndex];
    updateSelection();

    return true;
  };

  const canMoveSelection = (direction) => {
    const currentIndex = selectedLink ? links.indexOf(selectedLink) : -1;
    const nextIndex = currentIndex + direction;
    return nextIndex >= -1 && nextIndex < links.length;
  };

  const scheduleWheelUnlock = () => {
    window.clearTimeout(wheelUnlockTimer);
    wheelUnlockTimer = window.setTimeout(() => {
      wheelLocked = false;
      lastWheelDirection = 0;
    }, 450);
  };

  updateSelection();

  links.forEach((link) => {
    link.addEventListener("pointerenter", () => {
      hoveredLink = link;
      updateSelection();
    });

    link.addEventListener("pointerleave", () => {
      if (hoveredLink === link) {
        hoveredLink = null;
      }
      updateSelection();
    });

    link.addEventListener("focus", () => {
      focusedLink = link;
      updateSelection();
    });

    link.addEventListener("blur", () => {
      if (focusedLink === link) {
        focusedLink = null;
      }
      updateSelection();
    });
  });

  if (links.length > 0) {
    window.addEventListener("wheel", (event) => {
      const direction = Math.sign(event.deltaY);
      if (!direction || !canMoveSelection(direction)) {
        return;
      }

      event.preventDefault();
      if (wheelLocked && direction === lastWheelDirection) {
        scheduleWheelUnlock();
        return;
      }

      wheelLocked = true;
      lastWheelDirection = direction;
      scheduleWheelUnlock();
      moveSelection(direction);
    }, { passive: false });

    window.addEventListener("keydown", (event) => {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }

      const direction = event.key === "ArrowDown" || event.key === "PageDown" ||
        (event.key === " " && !event.shiftKey)
        ? 1
        : event.key === "ArrowUp" || event.key === "PageUp" ||
          (event.key === " " && event.shiftKey)
          ? -1
          : 0;

      if (direction && moveSelection(direction)) {
        event.preventDefault();
      }
    });

    let touchStartY = null;
    window.addEventListener("touchstart", (event) => {
      touchStartY = event.touches.length === 1 ? event.touches[0].clientY : null;
    }, { passive: true });

    window.addEventListener("touchend", (event) => {
      if (touchStartY === null || event.changedTouches.length !== 1) {
        touchStartY = null;
        return;
      }

      const distance = touchStartY - event.changedTouches[0].clientY;
      touchStartY = null;
      if (Math.abs(distance) >= 30) {
        moveSelection(Math.sign(distance));
      }
    }, { passive: true });
  }
})();
