(function () {
	"use strict";

	var root = document.documentElement;
	var header = document.querySelector(".site-header");
	var nav = document.getElementById("nav");
	var menuBtn = document.getElementById("menu-btn");
	var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

	/* ---------- theme: light / dark ---------- */
	var themeBtn = document.getElementById("theme-btn");
	function applyTheme(t, save) {
		root.setAttribute("data-theme", t);
		themeBtn.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode");
		var meta = document.querySelector('meta[name="theme-color"]');
		if (meta) meta.setAttribute("content", t === "dark" ? "#0b0f16" : "#ffffff");
		if (save) { try { localStorage.setItem("theme", t); } catch (e) {} }
	}
	applyTheme(root.getAttribute("data-theme") || "light", false);
	themeBtn.addEventListener("click", function () {
		applyTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark", true);
	});
	if (window.matchMedia) {
		matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (e) {
			var saved = null; try { saved = localStorage.getItem("theme"); } catch (x) {}
			if (!saved) applyTheme(e.matches ? "dark" : "light", false);
		});
	}

	/* ---------- header border + scroll progress ---------- */
	var bar = document.getElementById("progress");
	function onScroll() {
		header.classList.toggle("is-stuck", window.scrollY > 8);
		var max = document.documentElement.scrollHeight - window.innerHeight;
		bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ")";
	}
	onScroll();
	window.addEventListener("scroll", onScroll, { passive: true });

	/* ---------- mobile menu ---------- */
	function setMenu(open) {
		nav.classList.toggle("is-open", open);
		menuBtn.setAttribute("aria-expanded", String(open));
		menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
	}
	menuBtn.addEventListener("click", function () { setMenu(!nav.classList.contains("is-open")); });
	nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
	document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

	/* ---------- highlight the section being read ---------- */
	var links = Array.prototype.slice.call(document.querySelectorAll(".nav ul a"));
	var map = {};
	links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
	if ("IntersectionObserver" in window) {
		var spy = new IntersectionObserver(function (entries) {
			entries.forEach(function (en) {
				var link = map[en.target.id];
				if (!link) return;
				if (en.isIntersecting) {
					links.forEach(function (a) { a.classList.remove("is-current"); });
					link.classList.add("is-current");
				} else {
					link.classList.remove("is-current");
				}
			});
		}, { rootMargin: "-45% 0px -50% 0px" });
		Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
	}

	/* ---------- reveal on scroll ---------- */
	function setupReveal() {
		var els = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
		// small stagger for items that sit next to each other
		["#experience .job", ".skill-group", ".cards .card", ".edu li"].forEach(function (sel) {
			Array.prototype.slice.call(document.querySelectorAll(sel)).forEach(function (el, i) {
				el.style.setProperty("--d", (i % 4) * 90 + "ms");
			});
		});
		document.querySelectorAll(".edu li").forEach(function (el) { el.classList.add("reveal"); els.push(el); });
		document.querySelectorAll(".cards .card").forEach(function (el) { el.classList.add("reveal", "reveal-zoom"); els.push(el); });
		if (!("IntersectionObserver" in window) || reduce) { els.forEach(function (e) { e.classList.add("in"); }); return; }
		var io = new IntersectionObserver(function (entries) {
			entries.forEach(function (en) {
				if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
			});
		}, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
		els.forEach(function (e) { io.observe(e); });
	}

	/* ---------- typed role line ---------- */
	(function typed() {
		var el = document.getElementById("typed");
		if (!el || reduce) return;
		var words = ["Java and C++ programmer", "Software engineering student", "AI learner", "Event organiser", "Photographer"];
		var w = 0, c = 0, del = false;
		function tick() {
			var word = words[w];
			c += del ? -1 : 1;
			el.textContent = word.slice(0, c);
			var wait = del ? 28 : 65;
			if (!del && c === word.length) { wait = 1700; del = true; }
			else if (del && c === 0) { del = false; w = (w + 1) % words.length; wait = 350; }
			setTimeout(tick, wait);
		}
		el.textContent = "";
		setTimeout(tick, 900);
	})();

	/* ---------- hero: gentle parallax with the mouse ---------- */
	(function parallax() {
		var art = document.querySelector(".hero-art");
		if (!art || reduce || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
		var img = art.querySelector("img");
		document.querySelector(".hero").addEventListener("mousemove", function (e) {
			var r = this.getBoundingClientRect();
			var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
			img.style.transform = "translate(" + (x * -14).toFixed(1) + "px," + (y * -8).toFixed(1) + "px)";
		});
		document.querySelector(".hero").addEventListener("mouseleave", function () { img.style.transform = ""; });
	})();

	/* ---------- photo slider beside "About me" ---------- */
	(function slider() {
		var box = document.getElementById("slider");
		if (!box) return;
		var imgs = Array.prototype.slice.call(box.querySelectorAll(".slides img"));
		var dotsEl = document.getElementById("slider-dots");
		var i = 0, timer = null, hold = false;
		if (imgs.length < 2) { dotsEl.style.display = "none"; return; }
		var dots = imgs.map(function (_, n) {
			var b = document.createElement("button");
			b.type = "button"; b.setAttribute("aria-label", "Show photo " + (n + 1));
			b.addEventListener("click", function () { show(n); restart(); });
			dotsEl.appendChild(b); return b;
		});
		function show(n) {
			imgs[i].classList.remove("is-active"); dots[i].classList.remove("is-active");
			i = (n + imgs.length) % imgs.length;
			imgs[i].classList.add("is-active"); dots[i].classList.add("is-active");
		}
		function restart() { clearInterval(timer); if (!reduce) timer = setInterval(function () { if (!hold) show(i + 1); }, 4500); }
		box.addEventListener("mouseenter", function () { hold = true; });
		box.addEventListener("mouseleave", function () { hold = false; });
		dots[0].classList.add("is-active");
		restart();
	})();

	/* ---------- projects: FoodFlow link + cards from js/projects.js ---------- */
	(function projects() {
		var cfg = window.PORTFOLIO || {};
		var ff = document.getElementById("ff-repo");
		if (ff && cfg.foodflowRepo) ff.href = cfg.foodflowRepo;
		var list = document.getElementById("project-list");
		var title = document.getElementById("more-title");
		var items = cfg.projects || [];
		if (!list) return;

		function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }

		if (!items.length) {
			var empty = el("div", "card is-empty");
			var body = el("div", "card-body");
			body.appendChild(el("p", "kind", "More on the way"));
			body.appendChild(el("h3", "", "New projects will appear here"));
			empty.appendChild(body);
			list.appendChild(empty);
			return;
		}
		title.hidden = false;
		items.forEach(function (p) {
			var a = el("a", "card");
			a.href = p.repo || "#"; a.target = "_blank"; a.rel = "noopener";
			a.setAttribute("aria-label", p.title + " (opens on GitHub)");
			var media = el("div", "card-img");
			if (p.image) {
				var img = document.createElement("img");
				img.src = p.image; img.alt = ""; img.loading = "lazy"; media.appendChild(img);
			} else {
				media.appendChild(el("div", "card-ph", (p.title || "?").charAt(0).toUpperCase()));
			}
			a.appendChild(media);
			var b = el("div", "card-body");
			if (p.kind) b.appendChild(el("p", "kind", p.kind));
			b.appendChild(el("h3", "", p.title));
			if (p.description) b.appendChild(el("p", "", p.description));
			if (p.tags && p.tags.length) {
				var ul = el("ul", "tags");
				p.tags.forEach(function (t) { ul.appendChild(el("li", "", t)); });
				b.appendChild(ul);
			}
			var more = el("span", "more", "View on GitHub ");
			more.innerHTML += '<svg class="i"><use href="#i-github-arrow"/></svg>';
			b.appendChild(more);
			a.appendChild(b);
			list.appendChild(a);
		});
	})();

	setupReveal();

	/* ---------- footer year ---------- */
	var y = document.getElementById("year");
	if (y) y.textContent = new Date().getFullYear();

	/* ---------- featured project: switch screenshots ---------- */
	var main = document.getElementById("ff-main");
	var thumbs = document.querySelectorAll(".thumb");
	thumbs.forEach(function (t) {
		t.addEventListener("click", function () {
			thumbs.forEach(function (o) { o.classList.remove("is-active"); });
			t.classList.add("is-active");
			main.src = t.getAttribute("data-src");
			main.alt = t.getAttribute("data-alt");
		});
	});

	/* ---------- image viewer ---------- */
	var box = document.getElementById("lightbox");
	var boxImg = document.getElementById("lb-img");
	document.addEventListener("click", function (e) {
		var trigger = e.target.closest("[data-zoom]");
		if (!trigger) return;
		var img = trigger.querySelector("img");
		boxImg.src = img.currentSrc || img.src;
		boxImg.alt = img.alt;
		if (typeof box.showModal === "function") box.showModal(); else window.open(boxImg.src, "_blank");
	});
	document.getElementById("lb-close").addEventListener("click", function () { box.close(); });
	box.addEventListener("click", function (e) { if (e.target === box || e.target === boxImg) box.close(); });

	/* ---------- contact form ---------- */
	var form = document.getElementById("contact-form");
	var statusEl = document.getElementById("cf-status");
	var sendBtn = document.getElementById("cf-send");
	var cfg = window.SITE_CONFIG || {};

	function fieldError(id, msg) {
		var p = document.getElementById("err-" + id);
		var input = document.getElementById("cf-" + id);
		p.textContent = msg || "";
		input.closest(".field").classList.toggle("has-error", !!msg);
		input.setAttribute("aria-invalid", msg ? "true" : "false");
	}
	function setStatus(text, kind) { statusEl.textContent = text; statusEl.className = "status" + (kind ? " " + kind : ""); }

	function validate() {
		var name = form.name.value.trim(), email = form.email.value.trim(), msg = form.message.value.trim();
		var ok = true, first = null;
		fieldError("name", name ? "" : "Please enter your name.");
		if (!name) { ok = false; first = first || form.name; }
		var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
		fieldError("email", emailOk ? "" : "Please enter a valid email address so I can reply.");
		if (!emailOk) { ok = false; first = first || form.email; }
		fieldError("message", msg.length >= 10 ? "" : "Please write a short message (at least 10 characters).");
		if (msg.length < 10) { ok = false; first = first || form.message; }
		if (first) first.focus();
		return ok;
	}

	function mailtoFallback(data) {
		var body = data.message + "\n\n" + data.name + "\n" + data.email;
		window.location.href = "mailto:" + cfg.toEmail +
			"?subject=" + encodeURIComponent(data.subject) + "&body=" + encodeURIComponent(body);
		setStatus("Your email app should open with the message ready. Press send there to finish.", "ok");
	}

	form.addEventListener("submit", function (e) {
		e.preventDefault();
		setStatus("");
		if (!validate()) return;
		if (form.botcheck.checked) return;               // spam trap

		var data = {
			name: form.name.value.trim(),
			email: form.email.value.trim(),
			subject: form.subject.value.trim() || "New message from your portfolio",
			message: form.message.value.trim()
		};

		if (!cfg.web3formsKey) { mailtoFallback(data); return; }

		sendBtn.disabled = true;
		sendBtn.textContent = "Sending...";
		fetch("https://api.web3forms.com/submit", {
			method: "POST",
			headers: { "Content-Type": "application/json", "Accept": "application/json" },
			body: JSON.stringify({
				access_key: cfg.web3formsKey,
				name: data.name,
				email: data.email,
				subject: data.subject,
				message: data.message,
				from_name: "Portfolio website"
			})
		})
		.then(function (r) { return r.json(); })
		.then(function (res) {
			if (res && res.success) {
				form.reset();
				setStatus("Thank you, " + data.name + ". Your message was sent and I will reply to " + data.email + ".", "ok");
			} else {
				throw new Error((res && res.message) || "Send failed");
			}
		})
		.catch(function () {
			setStatus("The message could not be sent. Please check your connection and try again, or email " + cfg.toEmail + " directly.", "bad");
		})
		.then(function () {
			sendBtn.disabled = false;
			sendBtn.textContent = "Send message";
		});
	});
})();
