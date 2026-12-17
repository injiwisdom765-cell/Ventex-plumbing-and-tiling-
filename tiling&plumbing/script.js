const YOUR_CLOUD_NAME = "mj34l07g";
const YOUR_WHATSAPP_NUMBER = "2348002348900";

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-whatsapp-link]").forEach((link) => {
    link.href = `https://wa.me/${YOUR_WHATSAPP_NUMBER}`;
  });
  // Mobile Navigation Toggle
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const navLinks = document.getElementById("navLinks");

  mobileMenuBtn.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });

  // Active Navigation Link Highlight
  const links = document.querySelectorAll(".nav-links a");
  links.forEach((link) => {
    link.addEventListener("click", () => {
      links.forEach((l) => l.classList.remove("active"));
      link.classList.add("active");
      navLinks.classList.remove("open");
    });
  });

  const partnersSection = document.getElementById("partners");
  if (partnersSection) {
    const revealPartnersSection = (updateHash) => {
      partnersSection.hidden = false;
      if (updateHash && window.location.hash !== "#partners") {
        window.location.hash = "partners";
      }
      partnersSection.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    document.querySelectorAll('a[href="#partners"]').forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        revealPartnersSection(true);
      });
    });

    if (window.location.hash === "#partners") {
      revealPartnersSection(false);
    }
  }

  // Quote Modal Controls
  const quoteModal = document.getElementById("quoteModal");
  if (quoteModal) {
    const openQuoteModalBtn = document.getElementById("openQuoteModal");
    const closeQuoteModalBtn = document.getElementById("closeQuoteModal");
    const serviceSelect = document.getElementById("serviceType");
    const customServiceGroup = document.getElementById("customServiceGroup");
    const customServiceInput = document.getElementById("customService");
    const quoteTriggers = document.querySelectorAll(".quote-trigger");
    const quoteForm = document.getElementById("quoteForm");
    const formSuccess = document.getElementById("formSuccess");

    const updateCustomServiceField = () => {
      const isOtherService = serviceSelect.value === "Other";
      customServiceGroup.hidden = !isOtherService;
      customServiceInput.required = isOtherService;
    };

    serviceSelect.addEventListener("change", updateCustomServiceField);

    const openModal = (selectedService = null) => {
      if (selectedService) {
        serviceSelect.value = selectedService;
      }
      updateCustomServiceField();
      quoteForm.style.display = "block";
      formSuccess.style.display = "none";
      quoteModal.classList.add("active");
    };

    openQuoteModalBtn.addEventListener("click", () => openModal());

    quoteTriggers.forEach((trigger) => {
      trigger.addEventListener("click", (e) => {
        e.preventDefault();
        const service = trigger.getAttribute("data-service");
        openModal(service);
      });
    });

    closeQuoteModalBtn.addEventListener("click", () => {
      quoteModal.classList.remove("active");
    });

    quoteModal.addEventListener("click", (e) => {
      if (e.target === quoteModal) {
        quoteModal.classList.remove("active");
      }
    });

    quoteForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const fullName = document.getElementById("fullName").value.trim();
      const phone = document.getElementById("phone").value.trim();
      const service =
        serviceSelect.value === "Other"
          ? customServiceInput.value.trim()
          : serviceSelect.value;
      const details =
        document.getElementById("details").value.trim() ||
        "No extra details provided";

      const message =
        `Hello Vertex Tiling & Plumbing! I would like to request a free quote.\n\n` +
        `*Name:* ${fullName}\n` +
        `*Phone:* ${phone}\n` +
        `*Service Needed:* ${service}\n` +
        `*Project Details:* ${details}`;
      const whatsappURL =
        `https://wa.me/${YOUR_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

      window.open(whatsappURL, "_blank", "noopener,noreferrer");
      quoteForm.style.display = "none";
      formSuccess.style.display = "block";

      setTimeout(() => {
        quoteForm.reset();
        quoteModal.classList.remove("active");
      }, 2500);
    });
  }

  const reviewModal = document.getElementById("reviewModal");
  if (reviewModal) {
    const reviewTriggers = document.querySelectorAll(".review-trigger");
    const closeReviewModalButton = document.getElementById("closeReviewModal");
    const reviewForm = document.getElementById("reviewForm");
    const reviewName = document.getElementById("reviewName");
    const reviewText = document.getElementById("reviewText");
    const reviewSuccess = document.getElementById("reviewSuccess");
    let activeReviewTrigger = null;

    const closeReviewModal = () => {
      reviewModal.classList.remove("active");
      reviewModal.setAttribute("aria-hidden", "true");
      if (activeReviewTrigger) {
        activeReviewTrigger.focus();
      }
    };

    reviewTriggers.forEach((trigger) => {
      trigger.addEventListener("click", (event) => {
        event.preventDefault();
        activeReviewTrigger = trigger;
        reviewForm.reset();
        reviewForm.hidden = false;
        reviewSuccess.hidden = true;
        reviewModal.classList.add("active");
        reviewModal.setAttribute("aria-hidden", "false");
        reviewText.focus();
      });
    });

    closeReviewModalButton.addEventListener("click", closeReviewModal);
    reviewModal.addEventListener("click", (event) => {
      if (event.target === reviewModal) {
        closeReviewModal();
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && reviewModal.classList.contains("active")) {
        closeReviewModal();
      }
    });

    reviewForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const review = reviewText.value.trim();
      if (!review) {
        reviewText.value = "";
        reviewText.reportValidity();
        return;
      }

      const name = reviewName.value.trim();
      const message =
        `Hello Vertex Tiling & Plumbing! I would like to share a review.\n\n` +
        (name ? `*Name:* ${name}\n` : "") +
        `*Review:*\n${review}`;
      const whatsappURL =
        `https://wa.me/${YOUR_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

      window.open(whatsappURL, "_blank", "noopener,noreferrer");
      reviewForm.hidden = true;
      reviewSuccess.hidden = false;
    });
  }

  const projectsGrid = document.getElementById("projectsGrid");
  if (projectsGrid) {
    const galleryLoadStatus = document.getElementById("galleryLoadStatus");
    const galleryFilterButtons = document.querySelectorAll(".gallery-filter");
    let activeGalleryCategory = "all";

    const applyGalleryFilter = () => {
      projectsGrid.querySelectorAll(".project-item").forEach((item) => {
        item.hidden =
          activeGalleryCategory !== "all" &&
          item.dataset.category !== activeGalleryCategory;
      });
    };

    galleryFilterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        activeGalleryCategory = button.dataset.category;
        galleryFilterButtons.forEach((filterButton) => {
          const isActive = filterButton === button;
          filterButton.classList.toggle("active", isActive);
          filterButton.setAttribute("aria-pressed", String(isActive));
        });
        applyGalleryFilter();
      });
    });

    const loadCloudinaryProjects = async () => {
      if (YOUR_CLOUD_NAME === "YOUR_CLOUD_NAME") {
        return;
      }

      const cloudName = encodeURIComponent(YOUR_CLOUD_NAME);
      const listUrl =
        `https://res.cloudinary.com/${cloudName}/image/list/vertex-gallery.json`;
      const response = await fetch(listUrl, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`Cloudinary returned status ${response.status}.`);
      }

      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error("Cloudinary returned an invalid image list.");
      }

      if (!Array.isArray(result.resources)) {
        throw new Error("The Cloudinary image list is missing its resources.");
      }

      const resources = result.resources.filter(
        (resource) => resource.public_id && resource.format
      );
      if (resources.length === 0) {
        return;
      }

      const ratingCard = projectsGrid.querySelector(".rating-card");
      const fallbackProjects = projectsGrid.querySelectorAll("[data-fallback-project]");
      fallbackProjects.forEach((project) => project.remove());

      resources.forEach((resource) => {
        const context = resource.context && resource.context.custom
          ? resource.context.custom
          : {};
        const title =
          context.caption ||
          resource.public_id.split("/").pop().replace(/[-_]/g, " ");
        const category = ["tiling", "plumbing"].includes(context.category)
          ? context.category
          : "other";
        const publicId = resource.public_id
          .split("/")
          .map((part) => encodeURIComponent(part))
          .join("/");
        const version = resource.version ? `v${resource.version}/` : "";
        const imageUrl =
          `https://res.cloudinary.com/${cloudName}/image/upload/f_auto,q_auto/${version}${publicId}.${encodeURIComponent(resource.format)}`;

        const item = document.createElement("div");
        item.className = "project-item uploaded-project-item";
        item.dataset.category = category;

        const image = document.createElement("img");
        image.src = imageUrl;
        image.alt = title;
        image.loading = "lazy";

        const info = document.createElement("div");
        info.className = "project-info";

        const caption = document.createElement("p");
        caption.className = "project-description";
        caption.textContent = title;

        info.append(caption);
        item.append(image, info);
        projectsGrid.insertBefore(item, ratingCard);
      });

      applyGalleryFilter();
    };

    loadCloudinaryProjects().catch((error) => {
      galleryLoadStatus.hidden = false;
      galleryLoadStatus.textContent = `Uploaded gallery images could not be loaded: ${error.message}`;
    });
  }
});
