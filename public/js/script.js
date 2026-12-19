document.addEventListener("DOMContentLoaded", () => {
  // ==========================================
  // MOBILE NAVIGATION
  // ==========================================

  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");

      menuToggle.classList.toggle("active", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.innerHTML = isOpen ? "&times;" : "&#9776;";
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.innerHTML = "&#9776;";
      });
    });

    document.addEventListener("click", (event) => {
      const clickedInsideMenu = navLinks.contains(event.target);
      const clickedToggle = menuToggle.contains(event.target);

      if (!clickedInsideMenu && !clickedToggle) {
        navLinks.classList.remove("open");
        menuToggle.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.innerHTML = "&#9776;";
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 768) {
        navLinks.classList.remove("open");
        menuToggle.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.innerHTML = "&#9776;";
      }
    });
  }

  // ==========================================
  // FOOTER YEAR
  // ==========================================

  const currentYear = document.getElementById("currentYear");

  if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
  }

  // ==========================================
  // ACTIVE NAVIGATION LINK
  // ==========================================

  const currentPage = window.location.pathname.split("/").pop() || "index.html";

  document.querySelectorAll(".nav-links a").forEach((link) => {
    const linkPage = link.getAttribute("href");

    if (linkPage && linkPage.split("#")[0] === currentPage) {
      link.classList.add("active");
    }
  });

  // ==========================================
  // SMOOTH SCROLL
  // ==========================================

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");

      if (!targetId || targetId === "#") return;

      const target = document.querySelector(targetId);

      if (target) {
        event.preventDefault();

        target.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    });
  });

  // ==========================================
  // CONTACT FORM
  // ==========================================

  const contactForm = document.getElementById("projectEnquiryForm");

  if (contactForm) {
    const submitButton = document.getElementById("ctSubmitButton");

    const formNotice = document.getElementById("ctFormNotice");

    const originalButtonContent = submitButton.innerHTML;

    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }

      if (submitButton.disabled) return;

      const formData = new FormData(contactForm);

      const enquiry = {
        name: formData.get("name").trim(),
        email: formData.get("email").trim(),
        phone: formData.get("phone").trim(),
        company: formData.get("company").trim(),
        service: formData.get("service"),
        budget: formData.get("budget"),
        timeline: formData.get("timeline"),
        message: formData.get("message").trim(),
      };

      submitButton.disabled = true;
      submitButton.innerHTML = "SENDING ENQUIRY...";
      formNotice.textContent = "Submitting your enquiry...";
      formNotice.style.color = "#a77b43";

      try {
        const response = await fetch("/api/contact", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(enquiry),
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Unable to submit your enquiry.");
        }

        formNotice.textContent =
          result.message || "Your enquiry has been submitted successfully.";

        formNotice.style.color = "#287a4d";

        contactForm.reset();
      } catch (error) {
        formNotice.textContent =
          error.message || "Something went wrong. Please try again.";

        formNotice.style.color = "#b04444";
      } finally {
        submitButton.disabled = false;
        submitButton.innerHTML = originalButtonContent;
      }
    });
  }
});
