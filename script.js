/**
 * CloudFlow — Responsive SaaS Pricing Cards
 * Vanilla JavaScript for billing toggle, accessible modals, navigation, and form validation.
 * All pricing figures are read directly from HTML data attributes in index.html.
 */

(function () {
  "use strict";

  const MONTHS_IN_YEAR = 12;
  const PRICE_TRANSITION_MS = 160;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // State
  let currentBilling = "monthly";
  let lastFocusedElement = null;
  let updateTimerId = null;

  // DOM References
  const siteHeader = document.querySelector(".site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const primaryNav = document.getElementById("primary-nav");
  const billingToggleGroup = document.querySelector("[data-billing-toggle]");
  const toggleButtons = Array.from(document.querySelectorAll("[data-billing]"));
  const billingSummary = document.getElementById("billing-summary");
  const planCards = Array.from(document.querySelectorAll("[data-plan-card]"));
  const contactForm = document.getElementById("contact-form");
  const contactPlanSelect = document.getElementById("contact-plan");
  const contactNameInput = document.getElementById("contact-name");
  const contactFeedback = document.getElementById("contact-feedback");
  const currentYearEl = document.getElementById("current-year");

  // Modal References
  const modalBackdrop = document.getElementById("app-modal");
  const modalDialog = modalBackdrop ? modalBackdrop.querySelector(".modal-dialog") : null;
  const modalCloseBtn = document.getElementById("modal-close");
  const modalEyebrow = document.getElementById("modal-eyebrow");
  const modalTitle = document.getElementById("modal-title");
  const modalDescription = document.getElementById("modal-description");
  const modalBody = document.getElementById("modal-body");
  const modalPrimaryBtn = document.getElementById("modal-primary-btn");
  const modalSecondaryBtn = document.getElementById("modal-secondary-btn");

  /**
   * Read structured pricing metadata from a card element's data attributes.
   */
  function getPlanData(card) {
    const monthlyPrice = Number(card.dataset.monthlyPrice);
    const yearlyPrice = Number(card.dataset.yearlyPrice);
    const fullYearMonthlyTotal = monthlyPrice * MONTHS_IN_YEAR;
    const annualSavings = Math.max(0, fullYearMonthlyTotal - yearlyPrice);
    const savingsPercent = fullYearMonthlyTotal > 0
      ? Math.round((annualSavings / fullYearMonthlyTotal) * 100)
      : 0;
    const monthlyEquivalent = yearlyPrice / MONTHS_IN_YEAR;

    return {
      id: card.dataset.planId || "",
      name: card.dataset.planName || "Plan",
      currency: card.dataset.currency || "$",
      monthlyPrice,
      yearlyPrice,
      monthlyPeriod: card.dataset.monthlyPeriod || "/month",
      yearlyPeriod: card.dataset.yearlyPeriod || "/year",
      monthlyNote: card.dataset.monthlyNote || "Billed monthly",
      yearlyNote: card.dataset.yearlyNote || "Billed annually",
      fullYearMonthlyTotal,
      annualSavings,
      savingsPercent,
      monthlyEquivalent,
    };
  }

  /**
   * Format a numeric amount cleanly without unnecessary trailing zeros.
   */
  function formatAmount(value) {
    return Number.isInteger(value) ? String(value) : value.toFixed(2);
  }

  /**
   * Update a single card's displayed price, period, note, and savings indicator.
   */
  function renderCardPrice(card, billing) {
    const data = getPlanData(card);
    const priceValueEl = card.querySelector("[data-price-value]");
    const pricePeriodEl = card.querySelector("[data-price-period]");
    const priceNoteEl = card.querySelector("[data-price-note]");
    const priceSavingsEl = card.querySelector("[data-price-savings]");

    if (!priceValueEl || !pricePeriodEl || !priceNoteEl) {
      return;
    }

    const isYearly = billing === "yearly";
    const activePrice = isYearly ? data.yearlyPrice : data.monthlyPrice;
    const activePeriod = isYearly ? data.yearlyPeriod : data.monthlyPeriod;
    const activeNote = isYearly ? data.yearlyNote : data.monthlyNote;

    priceValueEl.textContent = formatAmount(activePrice);
    pricePeriodEl.textContent = activePeriod;
    priceNoteEl.textContent = activeNote;

    if (priceSavingsEl) {
      if (isYearly && data.annualSavings > 0) {
        priceSavingsEl.textContent = `Save ${data.currency}${formatAmount(data.annualSavings)}/yr (${data.currency}${formatAmount(data.monthlyEquivalent)}/mo eq.)`;
        priceSavingsEl.hidden = false;
      } else {
        priceSavingsEl.textContent = "";
        priceSavingsEl.hidden = true;
      }
    }
  }

  /**
   * Update the active billing cycle across toggle buttons, summary text, and all cards.
   */
  function setBillingCycle(billing, options = {}) {
    const { animate = true } = options;
    if (billing !== "monthly" && billing !== "yearly") {
      return;
    }

    currentBilling = billing;

    // Update toggle container state for CSS sliding indicator
    if (billingToggleGroup) {
      billingToggleGroup.setAttribute("data-active", billing);
    }

    // Update button states & ARIA attributes
    toggleButtons.forEach((btn) => {
      const isSelected = btn.dataset.billing === billing;
      btn.classList.toggle("is-active", isSelected);
      btn.setAttribute("aria-pressed", String(isSelected));
    });

    // Update accessible billing announcement
    if (billingSummary) {
      if (billing === "yearly") {
        const sample = planCards.length > 0 ? getPlanData(planCards[0]) : null;
        const pctText = sample ? `${sample.savingsPercent}%` : "20%";
        billingSummary.textContent = `Showing yearly billing. All yearly plans are billed annually upfront and save ${pctText} compared to monthly billing.`;
      } else {
        billingSummary.textContent = "Showing monthly billing. Switch to yearly billing to save compared to paying monthly for 12 months.";
      }
    }

    // Clear any pending transition frame before starting a new one
    if (updateTimerId) {
      window.clearTimeout(updateTimerId);
      updateTimerId = null;
    }

    const priceDisplays = planCards
      .map((card) => card.querySelector(".price-display"))
      .filter(Boolean);

    if (!animate || prefersReducedMotion.matches) {
      priceDisplays.forEach((el) => el.classList.remove("is-updating"));
      planCards.forEach((card) => renderCardPrice(card, billing));
      return;
    }

    // Smooth fade/slide update for pricing values
    priceDisplays.forEach((el) => el.classList.add("is-updating"));

    updateTimerId = window.setTimeout(() => {
      planCards.forEach((card) => renderCardPrice(card, billing));
      priceDisplays.forEach((el) => el.classList.remove("is-updating"));
      updateTimerId = null;
    }, PRICE_TRANSITION_MS);
  }

  /**
   * Bind click and keyboard arrow navigation for the Monthly / Yearly toggle.
   */
  function initBillingToggle() {
    if (!toggleButtons.length) {
      return;
    }

    toggleButtons.forEach((button, index) => {
      button.addEventListener("click", () => {
        if (button.dataset.billing !== currentBilling) {
          setBillingCycle(button.dataset.billing, { animate: true });
        }
      });

      button.addEventListener("keydown", (event) => {
        let nextIndex = null;

        if (event.key === "ArrowRight" || event.key === "ArrowDown") {
          nextIndex = (index + 1) % toggleButtons.length;
        } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
          nextIndex = (index - 1 + toggleButtons.length) % toggleButtons.length;
        } else if (event.key === "Home") {
          nextIndex = 0;
        } else if (event.key === "End") {
          nextIndex = toggleButtons.length - 1;
        }

        if (nextIndex !== null) {
          event.preventDefault();
          const targetBtn = toggleButtons[nextIndex];
          targetBtn.focus();
          setBillingCycle(targetBtn.dataset.billing, { animate: true });
        }
      });
    });

    // Ensure initial DOM state matches default monthly billing
    setBillingCycle("monthly", { animate: false });
  }

  /**
   * Initialize responsive mobile navigation menu.
   */
  function initMobileNav() {
    if (!menuToggle || !primaryNav) {
      return;
    }

    const setMenuOpen = (isOpen) => {
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
      primaryNav.classList.toggle("is-open", isOpen);
    };

    menuToggle.addEventListener("click", () => {
      const currentlyOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!currentlyOpen);
    });

    // Close menu when a navigation link is selected
    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        setMenuOpen(false);
      });
    });

    // Close menu on outside click
    document.addEventListener("click", (event) => {
      if (
        menuToggle.getAttribute("aria-expanded") === "true" &&
        !primaryNav.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });

    // Close menu on Escape key
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    // Reset state when resizing back above tablet/mobile breakpoint
    window.addEventListener("resize", () => {
      if (window.innerWidth > 768 && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
      }
    });
  }

  /**
   * Subtle sticky header elevation on scroll.
   */
  function initHeaderScroll() {
    if (!siteHeader) {
      return;
    }

    const updateHeaderState = () => {
      siteHeader.classList.toggle("is-scrolled", window.scrollY > 12);
    };

    updateHeaderState();
    window.addEventListener("scroll", updateHeaderState, { passive: true });
  }

  /**
   * Accessible modal controller with Escape key, backdrop close, and focus trap.
   */
  function openModal({ eyebrow, title, description, bodyElement, primaryLabel, onPrimary, showSecondary = true }) {
    if (!modalBackdrop || !modalDialog) {
      return;
    }

    lastFocusedElement = document.activeElement;
    modalEyebrow.textContent = eyebrow;
    modalTitle.textContent = title;
    modalDescription.textContent = description;

    modalBody.innerHTML = "";
    if (bodyElement) {
      modalBody.appendChild(bodyElement);
    }

    if (primaryLabel) {
      modalPrimaryBtn.textContent = primaryLabel;
      modalPrimaryBtn.hidden = false;
      modalPrimaryBtn.onclick = onPrimary || closeModal;
    } else {
      modalPrimaryBtn.hidden = true;
      modalPrimaryBtn.onclick = null;
    }

    modalSecondaryBtn.hidden = !showSecondary;
    modalSecondaryBtn.textContent = "Close";

    modalBackdrop.hidden = false;
    document.body.classList.add("modal-open");
    modalDialog.focus();
  }

  function closeModal() {
    if (!modalBackdrop || modalBackdrop.hidden) {
      return;
    }

    modalBackdrop.hidden = true;
    document.body.classList.remove("modal-open");

    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
      lastFocusedElement = null;
    }
  }

  function initModalEvents() {
    if (!modalBackdrop || !modalCloseBtn || !modalSecondaryBtn) {
      return;
    }

    modalCloseBtn.addEventListener("click", closeModal);
    modalSecondaryBtn.addEventListener("click", closeModal);

    modalBackdrop.addEventListener("click", (event) => {
      if (event.target === modalBackdrop) {
        closeModal();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (modalBackdrop.hidden) {
        return;
      }

      if (event.key === "Escape") {
        event.preventDefault();
        closeModal();
        return;
      }

      // Keep Tab focus inside the active dialog
      if (event.key === "Tab" && modalDialog) {
        const focusable = Array.from(
          modalDialog.querySelectorAll(
            'button:not([hidden]):not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          )
        );
        if (!focusable.length) {
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /**
   * Create a DOM summary row for the plan selection modal.
   */
  function createSummaryRow(label, value, extraClass = "") {
    const row = document.createElement("div");
    row.className = extraClass ? `summary-row ${extraClass}` : "summary-row";

    const labelSpan = document.createElement("span");
    labelSpan.textContent = label;

    const valueStrong = document.createElement("strong");
    valueStrong.textContent = value;

    row.append(labelSpan, valueStrong);
    return row;
  }

  /**
   * Handle CTA buttons on each pricing card.
   */
  function initPlanActions() {
    planCards.forEach((card) => {
      const actionBtn = card.querySelector("[data-plan-action]");
      if (!actionBtn) {
        return;
      }

      actionBtn.addEventListener("click", () => {
        const data = getPlanData(card);
        const actionType = actionBtn.dataset.planAction;

        // Contact Sales scrolls directly to the contact form with the plan pre-selected
        if (actionType === "contact") {
          const contactSection = document.getElementById("contact");
          if (contactPlanSelect) {
            contactPlanSelect.value = data.name;
          }
          if (contactSection) {
            contactSection.scrollIntoView({
              behavior: prefersReducedMotion.matches ? "auto" : "smooth",
              block: "start",
            });
          }
          if (contactNameInput) {
            window.setTimeout(() => {
              contactNameInput.focus({ preventScroll: true });
            }, prefersReducedMotion.matches ? 0 : 450);
          }
          return;
        }

        const isYearly = currentBilling === "yearly";
        const activePrice = isYearly ? data.yearlyPrice : data.monthlyPrice;
        const activePeriod = isYearly ? data.yearlyPeriod : data.monthlyPeriod;

        const container = document.createElement("div");
        const box = document.createElement("div");
        box.className = "summary-box";

        box.appendChild(createSummaryRow("Selected plan", data.name));
        box.appendChild(createSummaryRow("Billing cycle", isYearly ? "Yearly (billed annually)" : "Monthly"));

        if (isYearly && data.annualSavings > 0) {
          box.appendChild(
            createSummaryRow(
              "Annual savings",
              `${data.currency}${formatAmount(data.annualSavings)} (${data.savingsPercent}% off)`
            )
          );
        }

        box.appendChild(
          createSummaryRow(
            isYearly ? "Due today (annual)" : "Due today (monthly)",
            `${data.currency}${formatAmount(activePrice)}${activePeriod}`,
            "summary-total"
          )
        );

        const note = document.createElement("p");
        note.className = "summary-note";
        note.textContent = "This is a frontend demo checkout preview. Switch billing cycles anytime from the pricing table.";

        container.append(box, note);

        openModal({
          eyebrow: "Plan Selection",
          title: `Start with ${data.name}`,
          description: `You selected the CloudFlow ${data.name} plan on ${isYearly ? "yearly" : "monthly"} billing.`,
          bodyElement: container,
          primaryLabel: "Proceed to Contact",
          onPrimary: () => {
            closeModal();
            if (contactPlanSelect) {
              contactPlanSelect.value = data.name;
            }
            const contactSection = document.getElementById("contact");
            if (contactSection) {
              contactSection.scrollIntoView({
                behavior: prefersReducedMotion.matches ? "auto" : "smooth",
                block: "start",
              });
            }
          },
        });
      });
    });
  }

  /**
   * Handle Privacy Policy and Terms of Service footer modals.
   */
  function initLegalModals() {
    const legalButtons = document.querySelectorAll("[data-legal-modal]");
    const legalContent = {
      privacy: {
        eyebrow: "Legal",
        title: "Privacy Policy",
        description: "Summary of how CloudFlow handles information on this pricing showcase.",
        paragraphs: [
          "CloudFlow respects your privacy and collects only the minimum information required to respond to plan inquiries submitted through our contact form.",
          "Information entered on this static demo page stays locally in your browser and is not transmitted to any third-party server or analytics tracker.",
          "For production deployments, account data is protected with encryption in transit and at rest, and users can request data export or deletion at any time.",
        ],
      },
      terms: {
        eyebrow: "Legal",
        title: "Terms of Service",
        description: "Key terms governing CloudFlow subscription plans and billing cycles.",
        paragraphs: [
          "Monthly subscriptions renew each month and may be canceled before the next billing date with no cancellation fees.",
          "Yearly subscriptions are billed annually upfront at a 20% discount compared to paying the monthly rate for 12 consecutive months.",
          "Teams may upgrade or downgrade their plan at any time. Feature quotas and storage allocations adjust automatically to reflect the selected tier.",
        ],
      },
    };

    legalButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const key = button.dataset.legalModal;
        const entry = legalContent[key];
        if (!entry) {
          return;
        }

        const copyWrapper = document.createElement("div");
        copyWrapper.className = "legal-copy";
        entry.paragraphs.forEach((text) => {
          const p = document.createElement("p");
          p.textContent = text;
          copyWrapper.appendChild(p);
        });

        openModal({
          eyebrow: entry.eyebrow,
          title: entry.title,
          description: entry.description,
          bodyElement: copyWrapper,
          primaryLabel: null,
          showSecondary: true,
        });
      });
    });
  }

  /**
   * Handle Contact Sales form validation and accessible inline feedback.
   */
  function initContactForm() {
    if (!contactForm || !contactFeedback) {
      return;
    }

    const showFeedback = (message, type) => {
      contactFeedback.textContent = message;
      contactFeedback.className = `form-feedback is-${type}`;
      contactFeedback.hidden = false;
    };

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = (contactForm.elements.name.value || "").trim();
      const email = (contactForm.elements.email.value || "").trim();
      const plan = contactForm.elements.plan.value || "Enterprise";
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!name) {
        showFeedback("Please enter your full name so we can personalize our reply.", "error");
        contactForm.elements.name.focus();
        return;
      }

      if (!emailPattern.test(email)) {
        showFeedback("Please enter a valid work email address.", "error");
        contactForm.elements.email.focus();
        return;
      }

      showFeedback(
        `Thanks, ${name}! Your inquiry for the ${plan} plan (${currentBilling} billing) has been recorded in this demo. Our team typically replies within one business day.`,
        "success"
      );
      contactForm.reset();
      if (contactPlanSelect) {
        contactPlanSelect.value = plan;
      }
    });
  }

  /**
   * Initialize the application.
   */
  function init() {
    if (currentYearEl) {
      currentYearEl.textContent = String(new Date().getFullYear());
    }

    initBillingToggle();
    initMobileNav();
    initHeaderScroll();
    initModalEvents();
    initPlanActions();
    initLegalModals();
    initContactForm();
  }

  init();
})();

