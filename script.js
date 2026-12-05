// Keep the copyright year current without editing the page each year.
const yearElement = document.querySelector("#current-year");
if (yearElement) {
	yearElement.textContent = new Date().getFullYear();
}

// Let visitors open and close the mobile navigation with the menu button.
const menuToggle = document.querySelector(".menu-toggle");
const primaryNavigation = document.querySelector("#primary-navigation");

function closeNavigation() {
	if (!menuToggle || !primaryNavigation) return;
	menuToggle.setAttribute("aria-expanded", "false");
	menuToggle.setAttribute("aria-label", "Open navigation menu");
	primaryNavigation.classList.remove("is-open");
}

if (menuToggle && primaryNavigation) {
	menuToggle.addEventListener("click", () => {
		const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
		menuToggle.setAttribute("aria-expanded", String(!isExpanded));
		menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation menu" : "Close navigation menu");
		primaryNavigation.classList.toggle("is-open", !isExpanded);
	});

	primaryNavigation.querySelectorAll("a").forEach((link) => {
		link.addEventListener("click", closeNavigation);
	});

	document.addEventListener("keydown", (event) => {
		if (event.key === "Escape") closeNavigation();
	});

	window.addEventListener("resize", () => {
		if (window.matchMedia("(min-width: 860px)").matches) closeNavigation();
	});
}

// Reveal sections as they enter the viewport; show everything if motion is reduced or unsupported.
const revealItems = document.querySelectorAll(".reveal");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if ("IntersectionObserver" in window && !reducedMotion) {
	const revealObserver = new IntersectionObserver((entries, observer) => {
		entries.forEach((entry) => {
			if (entry.isIntersecting) {
				entry.target.classList.add("is-visible");
				observer.unobserve(entry.target);
			}
		});
	}, { threshold: 0.1 });

	revealItems.forEach((item) => {
		revealObserver.observe(item);
		const bounds = item.getBoundingClientRect();
		if (bounds.top < window.innerHeight && bounds.bottom > 0) {
			item.classList.add("is-visible");
			revealObserver.unobserve(item);
		}
	});
} else {
	revealItems.forEach((item) => item.classList.add("is-visible"));
}

// Show a clear replacement hint if an edited image path no longer resolves.
document.querySelectorAll("img").forEach((image) => {
	image.addEventListener("error", () => {
		const frame = image.parentElement;
		if (!frame || frame.querySelector(".image-error")) return;

		frame.classList.add("image-unavailable");
		const message = document.createElement("span");
		message.className = "image-error";
		message.textContent = `Image unavailable. Replace: ${image.alt}`;
		frame.append(message);
	});
});

// Validate the contact details locally. This page does not send or store messages.
const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

if (contactForm && formStatus) {
	contactForm.addEventListener("submit", (event) => {
		event.preventDefault();
		const fields = [...contactForm.querySelectorAll("input[required], textarea[required]")];
		let firstInvalidField = null;

		fields.forEach((field) => {
			const isEmail = field.type === "email";
			const isValid = field.value.trim() !== "" && (!isEmail || emailPattern.test(field.value.trim()));
			field.setAttribute("aria-invalid", String(!isValid));

			if (!isValid && !firstInvalidField) {
				firstInvalidField = field;
			}
		});

		if (firstInvalidField) {
			formStatus.textContent = firstInvalidField.type === "email" && firstInvalidField.value.trim() !== ""
				? "Please enter a valid email address."
				: "Please complete all fields before continuing.";
			formStatus.classList.add("is-error");
			firstInvalidField.focus();
			return;
		}

		formStatus.textContent = "Your details look good. This demo does not send messages; please email hello@example.com directly.";
		formStatus.classList.remove("is-error");
		fields.forEach((field) => field.setAttribute("aria-invalid", "false"));
	});

	contactForm.querySelectorAll("input, textarea").forEach((field) => {
		field.addEventListener("input", () => {
			field.removeAttribute("aria-invalid");
			formStatus.textContent = "";
			formStatus.classList.remove("is-error");
		});
	});
}

// Open every portfolio card in the shared project-detail dialog.
const projectDialog = document.querySelector("#project-dialog");
const projectCards = [...document.querySelectorAll(".selected-card, .discipline-card")];
const projectPinterestLink = projectDialog?.querySelector(".dialog-pinterest-link");
const projectPalette = ["#F7F3EC", "#D8B9B5", "#A7AE98", "#E8DED0", "#333333"];
let activeProjectIndex = 0;
let lastProjectTrigger = null;

const featuredProjectDetails = {
	"Sustainable Jute Fashion — Pirate Treasure Concept": {
		concept: "Academic fashion concept exploring jute, natural textures, and a pirate-treasure theme. Add your own references and design decisions here.",
		tools: "Add the materials, tools, and software you actually used.",
		outcome: "Add photographs and a description of your actual garment or project submission. The images here are visual references only."
	},
	"Dilawaiz Artwear": {
		concept: "Fabric painting and design exploring how original surface artwork can become wearable. Add your own artwork inspiration and placement choices.",
		tools: "Add the paints, fabrics, tools, and software you actually used.",
		outcome: "Add photographs of your painted fabric and finished artwear. The images here are visual references only."
	},
	"MZG Connect": {
		concept: "Local business digital promotion. Add the original brief, intended audience, and visual direction for this project.",
		tools: "Add the design software and tools used for this project.",
		outcome: "Add your actual MZG Connect promotional posts and campaign deliverables. The images here are visual references only."
	},
	"Textile Surface Pattern Collection": {
		concept: "Surface pattern collection developed through motif, rhythm, and color studies. Add the actual theme, references, and pattern-development decisions.",
		tools: "Add the drawing materials, software, and production tools you actually used.",
		outcome: "Add your finished pattern repeats, samples, or collection board. The images here are visual references only."
	}
};

function getProjectFromCard(card) {
	const title = card.querySelector("h3")?.textContent.replace(/\s+/g, " ").trim() || "Creative project";
	const category = card.querySelector(".category-label")?.textContent.trim() || "Creative practice";
	const description = card.querySelector(".selected-copy > p")?.textContent.trim()
		|| "Visual reference for this area of practice. Add a description of your own project.";
	const primaryImage = card.querySelector("img");
	const featured = featuredProjectDetails[title];
	const process = featured
		? ["Research and references", "Concept and initial exploration", "Material or visual development", "Add your actual finalization steps"]
		: ["Research and references", "Initial sketches or visual exploration", "Development and refinement", "Add your actual finalization steps"];
	const gallery = [primaryImage, ...card.querySelectorAll("img")].filter(Boolean).slice(0, 3).map((image) => ({
		src: image.getAttribute("src"),
		alt: image.alt
	}));

	return {
		title,
		category,
		description,
		concept: featured?.concept || `Inspiration for ${title.toLowerCase()}. Add your project brief, sources of inspiration, and design decisions here.`,
		tools: featured?.tools || "Add the tools, materials, and software used for this project.",
		outcome: featured?.outcome || "Add the actual final outcome. The current images are visual references only.",
		process,
		gallery
	};
}

function renderProject(index) {
	if (!projectDialog || !projectCards.length) return;
	activeProjectIndex = (index + projectCards.length) % projectCards.length;
	const project = getProjectFromCard(projectCards[activeProjectIndex]);
	const title = projectDialog.querySelector("#dialog-title");
	const gallery = projectDialog.querySelector(".dialog-gallery");
	const process = projectDialog.querySelector(".dialog-process");
	const palette = projectDialog.querySelector(".dialog-palette");

	title.textContent = project.title;
	projectDialog.querySelector(".dialog-category").textContent = project.category;
	projectDialog.querySelector(".dialog-description").textContent = project.description;
	projectDialog.querySelector(".dialog-concept").textContent = project.concept;
	projectDialog.querySelector(".dialog-tools").textContent = project.tools;
	projectDialog.querySelector(".dialog-outcome-copy").textContent = project.outcome;
	projectDialog.querySelector(".dialog-counter").textContent = `${String(activeProjectIndex + 1).padStart(2, "0")} / ${String(projectCards.length).padStart(2, "0")}`;
	projectPinterestLink.href = `https://www.pinterest.com/search/pins/?q=${encodeURIComponent(`${project.title} ${project.category} design inspiration`)}`;
	gallery.replaceChildren();
	process.replaceChildren();
	palette.replaceChildren();

	project.gallery.forEach((image, imageIndex) => {
		const figure = document.createElement("figure");
		const visual = document.createElement("img");
		const caption = document.createElement("figcaption");
		visual.src = image.src;
		visual.alt = image.alt;
		visual.loading = imageIndex === 0 ? "eager" : "lazy";
		visual.decoding = "async";
		caption.textContent = `Visual reference ${String(imageIndex + 1).padStart(2, "0")}`;
		figure.append(visual, caption);
		gallery.append(figure);
	});

	project.process.forEach((step, stepIndex) => {
		const item = document.createElement("li");
		const number = document.createElement("span");
		number.textContent = `${String(stepIndex + 1).padStart(2, "0")} /`;
		item.append(number, document.createTextNode(step));
		process.append(item);
	});

	projectPalette.forEach((color) => {
		const swatch = document.createElement("span");
		swatch.className = "palette-swatch";
		swatch.style.backgroundColor = color;
		swatch.textContent = color;
		palette.append(swatch);
	});

	gallery.scrollLeft = 0;
	projectDialog.querySelector(".dialog-scroll").scrollTop = 0;
}

if (projectDialog) {
	projectCards.forEach((card, index) => {
		card.querySelectorAll(".discipline-image, .selected-image, .project-open").forEach((trigger) => {
			if (trigger.tagName === "A") {
				trigger.setAttribute("role", "button");
				trigger.setAttribute("aria-haspopup", "dialog");
			}
			trigger.addEventListener("click", (event) => {
				if (event.target.closest(".project-link")) return;
				event.preventDefault();
				lastProjectTrigger = trigger;
				renderProject(index);
				projectDialog.showModal();
				document.body.classList.add("dialog-open");
				projectDialog.querySelector(".dialog-close").focus();
			});
		});
	});

	projectDialog.querySelector(".dialog-close").addEventListener("click", () => projectDialog.close());
	projectDialog.querySelectorAll(".dialog-project-nav").forEach((button) => {
		button.addEventListener("click", () => renderProject(activeProjectIndex + (button.dataset.direction === "next" ? 1 : -1)));
	});
	projectDialog.querySelector(".dialog-back").addEventListener("click", (event) => {
		event.preventDefault();
		projectDialog.close();
	});
	projectDialog.addEventListener("click", (event) => {
		if (event.target === projectDialog) projectDialog.close();
	});
	projectDialog.addEventListener("close", () => {
		document.body.classList.remove("dialog-open");
		lastProjectTrigger?.focus();
	});
	document.addEventListener("keydown", (event) => {
		if (!projectDialog.open) return;
		if (event.key === "ArrowRight") renderProject(activeProjectIndex + 1);
		if (event.key === "ArrowLeft") renderProject(activeProjectIndex - 1);
	});
}

// Add the JavaScript hook after the document starts loading so the page remains readable without scripts.
document.documentElement.classList.add("js");

// Keep the navigation aligned with the section currently in view.
const navigationLinks = [...document.querySelectorAll('.primary-navigation a[href^="#"]')];
const observedSections = [...document.querySelectorAll("main section[id]")];

if ("IntersectionObserver" in window && navigationLinks.length && observedSections.length) {
	const navigationObserver = new IntersectionObserver((entries) => {
		const visible = entries
			.filter((entry) => entry.isIntersecting)
			.sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

		if (!visible) return;
		const targetId = `#${visible.target.id}`;
		navigationLinks.forEach((link) => {
			link.classList.toggle("is-active", link.getAttribute("href") === targetId);
		});
	}, { rootMargin: "-25% 0px -60% 0px", threshold: [0.05, 0.25, 0.5] });

	observedSections.forEach((section) => navigationObserver.observe(section));
}