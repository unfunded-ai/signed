/* Free certificate of authenticity maker · /certificate/
 * Signed · unfunded.ai/signed/ (13 Dec 2026). Live preview, US Letter or A4, portrait or landscape, then a vector PDF
 * drawn in the browser. No account, no email, nothing sent anywhere.
 */
(function () {
	'use strict';

	var C = window.MSW_CERT || {};
	var S = C.sample || {};

	/* ---------- Hero: scale the two certificates to the dark table ---------- */
	function fitStage() {
		var stage = document.querySelector('[data-cert-stage]');
		if (!stage) { return; }
		var w = stage.clientWidth, h = stage.clientHeight;
		var s = h > w ? w * 0.000819 : w * 0.000545;
		stage.style.setProperty('--s', s.toFixed(4));
	}
	fitStage();
	window.addEventListener('resize', fitStage);

	var form = document.querySelector('[data-cert-form]');
	if (!form) { return; }

	var box = document.querySelector('[data-cert-preview-box]');
	var fit = document.querySelector('[data-cert-fit]');
	var label = document.querySelector('[data-cert-preview-label]');
	var get = form.querySelector('.cert-get');
	var msg = form.querySelector('[data-cert-msg]');
	var thumb = form.querySelector('[data-cert-thumb]');
	var photoName = form.querySelector('[data-cert-photo-name]');
	var photoLabel = form.querySelector('[data-cert-photo-label]');
	var photoInput = form.querySelector('[data-cert-photo]');

	var state = { paper: 'letter', orient: 'portrait', photo: null };
	var SIZES = { letter: [816, 1056], a4: [794, 1123] };
	var REQUIRED = ['work', 'year', 'medium', 'h', 'w', 'artist', 'date'];
	var FIELDS = ['work', 'year', 'inventory', 'medium', 'materials', 'h', 'w', 'd', 'artist', 'studio', 'web', 'city', 'date'];

	function esc(t) {
		return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
			return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
		});
	}
	function val(name) {
		var el = form.elements[name];
		return el ? String(el.value || '').trim() : '';
	}
	function dims(h, w, d, unit) {
		var p = [h, w, d].filter(function (v) { return v !== '' && v != null; });
		return p.length ? p.join(' × ') + ' ' + (unit === 'cm' ? 'cm' : 'in') : '';
	}

	/* ---------- What the preview shows: typed facts, or the demo artwork ---------- */
	function model() {
		var typed = {}, any = !!state.photo;
		FIELDS.forEach(function (k) {
			typed[k] = val(k);
			if (typed[k]) { any = true; }
		});
		function pick(k, optional) {
			if (typed[k]) { return { t: typed[k], s: false }; }
			if (optional && any) { return { t: '', s: false }; }
			return { t: S[k] || '', s: !!S[k] };
		}
		var m = {
			work: pick('work'), year: pick('year'), medium: pick('medium'), artist: pick('artist'), date: pick('date'),
			materials: pick('materials', true), inventory: pick('inventory', true),
			studio: pick('studio', true), web: pick('web', true), city: pick('city', true)
		};
		if (typed.h || typed.w || typed.d) {
			m.dims = { t: dims(typed.h, typed.w, typed.d, val('unit')), s: false };
		} else {
			m.dims = { t: dims(S.h, S.w, S.d, S.unit), s: true };
		}
		m.image = state.photo ? state.photo.url : (S.image || '');
		return m;
	}

	function v(x) { return x.s ? '<span class="is-sample">' + esc(x.t) + '</span>' : esc(x.t); }

	/* Top left: the artist in black, then studio and website, smaller, in grey.
	   Bottom: a blank line to sign (artist name under it) and the place and date, printed on its line. */
	function renderCert(m) {
		var rows = [['Artwork', m.work]];
		if (m.inventory.t) { rows.push(['Inventory', m.inventory]); }
		rows.push(['Year', m.year], ['Medium', m.medium]);
		if (m.materials.t) { rows.push(['Materials', m.materials]); }
		rows.push(['Dimensions', m.dims], ['Artist', m.artist]);
		var place = [m.city, m.date].filter(function (x) { return x.t; });
		var placeLabel = (!m.date.t || m.city.t) ? 'Place and date' : 'Date';
		var cls = 'coa coa--' + state.paper + (state.orient === 'landscape' ? ' coa--land' : '');
		var h = '<div class="' + cls + '" data-coa>';
		h += '<div class="coa__head"><div><p class="coa__artist">' + v(m.artist) + '</p>';
		if (m.studio.t || m.web.t) {
			h += '<div class="coa__sub">';
			if (m.studio.t) { h += '<p>' + v(m.studio) + '</p>'; }
			if (m.web.t) { h += '<p>' + v(m.web) + '</p>'; }
			h += '</div>';
		}
		h += '</div><div class="coa__right"><p class="coa__doc">Certificate of Authenticity</p>';
		if (m.inventory.t) { h += '<p class="coa__inv">Inventory ' + v(m.inventory) + '</p>'; }
		h += '</div></div><div class="coa__body"><div class="coa__media">';
		if (m.image) { h += '<img src="' + esc(m.image) + '" alt="' + esc(m.work.t + (m.artist.t ? ' by ' + m.artist.t : '') + ', on a certificate of authenticity') + '">'; }
		h += '</div><div class="coa__text"><p class="coa__kicker">Original work</p><p class="coa__name">' + v(m.work) + '</p><table class="coa__facts"><tbody>';
		rows.forEach(function (r) { h += '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + v(r[1]) + '</td></tr>'; });
		h += '</tbody></table><p class="coa__stmt">This document certifies that the work described above is an original artwork by ' + v(m.artist) + '.</p></div></div>';
		h += '<div class="coa__sign"><div><p class="coa__line"></p><p class="coa__lab">' + v(m.artist) + '</p></div>';
		h += '<div><p class="coa__line">' + place.map(v).join(', ') + '</p><p class="coa__lab">' + placeLabel + '</p></div></div>';
		h += '<p class="coa__foot" aria-hidden="true">&#160;</p></div>';   // no credit line on the artist's certificate; the empty line keeps the preview's spacing the same as the PDF
		return h;
	}

	function pageSize() {
		var b = SIZES[state.paper];
		return state.orient === 'landscape' ? [b[1], b[0]] : [b[0], b[1]];
	}
	function fitPreview() {
		var sz = pageSize();
		var cs = window.getComputedStyle(box);
		var maxW = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
		var s = Math.min(maxW / sz[0], 739 / sz[1]);
		fit.style.width = Math.round(sz[0] * s) + 'px';
		fit.style.height = Math.round(sz[1] * s) + 'px';
		fit.style.setProperty('--s', s.toFixed(4));
	}
	function render() {
		fit.innerHTML = renderCert(model());
		label.textContent = (state.paper === 'a4' ? 'A4' : 'US Letter') + ' · ' + (state.orient === 'landscape' ? 'Landscape' : 'Portrait');
		fitPreview();
	}

	form.addEventListener('input', function (e) {
		if (e.target && e.target.name) {
			e.target.removeAttribute('aria-invalid');
			render();
		}
	});
	form.addEventListener('change', function (e) {
		if (e.target && e.target.name === 'unit') { render(); }
	});
	window.addEventListener('resize', fitPreview);

	/* ---------- Paper size and orientation ---------- */
	function press(attr, value) {
		form.querySelectorAll('[' + attr + ']').forEach(function (b) {
			b.setAttribute('aria-pressed', b.getAttribute(attr) === value ? 'true' : 'false');
		});
	}
	form.querySelectorAll('[data-cert-paper]').forEach(function (b) {
		b.addEventListener('click', function () { state.paper = b.getAttribute('data-cert-paper'); press('data-cert-paper', state.paper); render(); });
	});
	form.querySelectorAll('[data-cert-orient]').forEach(function (b) {
		b.addEventListener('click', function () { state.orient = b.getAttribute('data-cert-orient'); press('data-cert-orient', state.orient); render(); });
	});

	/* ---------- Photograph (stays in the browser) ---------- */
	function setPhoto(file) {
		if (state.photo) { URL.revokeObjectURL(state.photo.url); }
		state.photo = file ? { url: URL.createObjectURL(file), name: file.name } : null;
		thumb.src = state.photo ? state.photo.url : (S.image || '');
		photoName.textContent = state.photo ? state.photo.name : 'No photograph yet';
		photoLabel.textContent = state.photo ? 'Replace' : 'Add photograph';
		thumb.parentNode.classList.toggle('has-photo', !!state.photo);
		render();
	}
	photoInput.addEventListener('change', function () {
		var f = photoInput.files && photoInput.files[0];
		if (!f) { return; }
		if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { say('Use a JPEG, PNG or WebP photograph.'); return; }
		if (f.size > 25 * 1024 * 1024) { say('That photograph is over 25 MB. Use a smaller copy.'); return; }
		say('');
		setPhoto(f);
	});

	/* ---------- Steps: ready, done. No email, no code: the PDF downloads at once. ---------- */
	function say(t) { msg.textContent = t || ''; }
	function step(name) { get.setAttribute('data-cert-step', name); say(''); }
	function busy(btn, on, text) {
		if (on) { btn.setAttribute('data-label', btn.textContent); btn.textContent = text; btn.disabled = true; }
		else { btn.textContent = btn.getAttribute('data-label') || btn.textContent; btn.disabled = false; }
	}

	function checkReady() {
		var first = null;
		REQUIRED.forEach(function (k) {
			var el = form.elements[k];
			if (!val(k)) { el.setAttribute('aria-invalid', 'true'); if (!first) { first = el; } }
		});
		if (first) {
			say('Fill in the title, year, medium, height, width, your name and the date first.');
			first.focus();
			return false;
		}
		if (!state.photo) {
			say('Add a photograph of the work first.');
			photoInput.focus();
			return false;
		}
		return true;
	}

	form.querySelector('[data-cert-again]').addEventListener('click', function () {
		['work', 'year', 'inventory', 'medium', 'materials', 'h', 'w', 'd'].forEach(function (k) { form.elements[k].value = ''; });
		photoInput.value = '';
		setPhoto(null);
		step('ready');
		form.scrollIntoView({ behavior: 'smooth', block: 'start' });
		form.elements.work.focus({ preventScroll: true });
	});

	/* Starting another work keeps the artist. Ending the session clears everyone. */
	var session = 0;
	var grid = form.closest('.cert-make__grid');
	var status = form.querySelector('[data-cert-status]');
	var hint = status.textContent;
	var readyBtn = form.querySelector('[data-cert-download]');
	var printBtn = form.querySelector('[data-cert-print]');
	printBtn.addEventListener('click', async function () {
		if (!checkReady()) return;
		var current = session;
		say('');
		printBtn.disabled = true;
		try { await output(current, true); }
		catch (e) {
			if (current === session) say('The print window could not open. Download the PDF to print your certificate.');
		} finally {
			if (current === session) printBtn.disabled = false;
		}
	});
	readyBtn.addEventListener('click', function () {
		if (!checkReady()) { return; }
		busy(readyBtn, true, 'Making the PDF');
		var current = session;
		output(current, false).then(function () {
			if (session === current) { busy(readyBtn, false); }
		}).catch(function (e) {
			if (session === current) { busy(readyBtn, false); say(e.message); }
		});
	});

	/* ---------- The PDF ---------- */
	function loadImage(src) {
		return new Promise(function (res, rej) {
			var i = new Image();
			i.onload = function () { res(i); };
			i.onerror = function () { rej(new Error('That photograph could not be read. Try a JPEG.')); };
			i.src = src;
		});
	}
	function toJpeg(img) {
		var max = 2000, w = img.naturalWidth, h = img.naturalHeight;
		var k = Math.min(1, max / Math.max(w, h));
		var c = document.createElement('canvas');
		c.width = Math.round(w * k);
		c.height = Math.round(h * k);
		var x = c.getContext('2d');
		x.fillStyle = '#ffffff';
		x.fillRect(0, 0, c.width, c.height);
		x.drawImage(img, 0, 0, c.width, c.height);
		return { data: c.toDataURL('image/jpeg', 0.9), w: c.width, h: c.height };
	}
	function facts() {
		return {
			work: val('work'), year: val('year'), inventory: val('inventory'), medium: val('medium'), materials: val('materials'),
			dims: dims(val('h'), val('w'), val('d'), val('unit')), artist: val('artist'), studio: val('studio'), web: val('web'),
			city: val('city'), date: val('date')
		};
	}

	function draw(doc, d, im, land) {
		var W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight();
		var X = 43.3, R = W - X, CW = R - X, top = land ? 33 : 36;
		var INK = [25, 27, 28], MUTE = [98, 102, 106], RULE = [214, 214, 214];
		function font(style, size, color) {
			doc.setFont('helvetica', style);
			doc.setFontSize(size);
			var c = color || INK;
			doc.setTextColor(c[0], c[1], c[2]);
		}
		function line(x1, y1, x2, y2, width, color) {
			doc.setDrawColor(color[0], color[1], color[2]);
			doc.setLineWidth(width);
			doc.line(x1, y1, x2, y2);
		}
		function caps(t, x, y, size, center) {
			var sp = size * 0.19;
			doc.setCharSpace(sp);
			var w = doc.getTextWidth(t) + sp * (t.length - 1);
			doc.text(t, center ? x - w / 2 : x, y, { baseline: 'top' });
			doc.setCharSpace(0);
		}
		function image(x, y, w, h) {
			var k = Math.min(w / im.w, h / im.h), dw = im.w * k, dh = im.h * k;
			doc.addImage(im.data, 'JPEG', x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
		}
		var rows = [['Artwork', d.work]];
		if (d.inventory) { rows.push(['Inventory', d.inventory]); }
		rows.push(['Year', d.year], ['Medium', d.medium]);
		if (d.materials) { rows.push(['Materials', d.materials]); }
		rows.push(['Dimensions', d.dims], ['Artist', d.artist]);
		function tableHeight(w, th) {
			font('normal', 10);
			var hgt = 0;
			rows.forEach(function (r) { hgt += Math.max(1, doc.splitTextToSize(String(r[1] || ''), w - w * th - 12).length) * 15 + 6; });
			return hgt;
		}
		function table(x, y, w, th) {
			var thW = w * th;
			rows.forEach(function (r) {
				font('normal', 10);
				var lines = doc.splitTextToSize(String(r[1] || ''), w - thW - 12);
				font('bold', 10, MUTE);
				doc.text(r[0], x + 6, y + 5, { baseline: 'top' });
				font('normal', 10);
				lines.forEach(function (ln, i) { doc.text(ln, x + thW + 6, y + 5 + i * 15, { baseline: 'top' }); });
				y += Math.max(1, lines.length) * 15 + 6;
				line(x, y, x + w, y, 0.75, RULE);
			});
			return y;
		}
		var statement = 'This document certifies that the work described above is an original artwork by ' + d.artist + '.';

		/* Header: the artist in black capitals, then studio and website, smaller, in grey */
		var leftMax = CW - 260, y = top;
		font('bold', 10.5);
		doc.setCharSpace(2);
		doc.splitTextToSize(d.artist.toUpperCase(), leftMax * 0.82).forEach(function (ln) { doc.text(ln, X, y, { baseline: 'top' }); y += 14; });
		doc.setCharSpace(0);
		var sub = [d.studio, d.web].filter(Boolean);
		if (sub.length) {
			y += 3.75;
			font('normal', 8.25, MUTE);
			doc.setCharSpace(0.26);
			sub.forEach(function (s) {
				doc.splitTextToSize(s, leftMax * 0.94).forEach(function (ln) { doc.text(ln, X, y, { baseline: 'top' }); y += 12.4; });
			});
			doc.setCharSpace(0);
		}
		font('bold', 21);
		doc.text('Certificate of Authenticity', R, top, { align: 'right', baseline: 'top' });
		var ry = top + 29;
		if (d.inventory) { font('normal', 12); doc.text('Inventory ' + d.inventory, R, ry, { align: 'right', baseline: 'top' }); ry += 17; }
		var hb = Math.max(top + 55, Math.max(y, ry) + 13);
		line(X, hb, R, hb, 1.5, INK);

		/* Bottom block, anchored to the page: the footer sits on the bottom margin (same as the top),
		   the signature and date lines above it, and at least 56pt of clear paper above the lines. */
		var footTop = H - top - 9.5;
		var fy = footTop - 8;
		var sy = fy - 43;
		var limit = sy - 56;
		var place = [d.city, d.date].filter(Boolean).join(', ');
		var placeLabel = (!d.date || d.city) ? 'Place and date' : 'Date';
		function signAndFoot() {
			var colW = (CW - 38) / 2, dx = X + colW + 38;
			line(X, sy, X + colW, sy, 1, INK);
			line(dx, sy, R, sy, 1, INK);
			if (place) {
				font('normal', 10);
				var pl = doc.splitTextToSize(place, colW);
				pl.forEach(function (ln, i) { doc.text(ln, dx, sy - 5 - (pl.length - 1 - i) * 15, { baseline: 'bottom' }); });
			}
			font('normal', 9);
			doc.text(d.artist, X, sy + 4, { baseline: 'top' });
			doc.text(placeLabel, dx, sy + 4, { baseline: 'top' });
			font('normal', 8);
			// (19 Dec 2026) no credit line printed on the certificate; the space at the foot stays, so the layout is unchanged
		}

		if (!land) {
			font('bold', 21);
			var tl = doc.splitTextToSize(d.work, CW);
			font('normal', 10);
			var sl = doc.splitTextToSize(statement, CW);
			var above = hb + 18 + 16.8 + tl.length * 25.2 + 14 + 14 + tableHeight(CW, 0.34) + 10 + sl.length * 16;
			var imgH = Math.max(110, Math.min(H - 522, limit - above));
			y = hb + 18;
			font('bold', 9);
			caps('ORIGINAL WORK', W / 2, y, 9, true);
			y += 16.8;
			font('bold', 21);
			tl.forEach(function (ln) { doc.text(ln, W / 2, y, { align: 'center', baseline: 'top' }); y += 25.2; });
			y += 14;
			image(X, y, CW, imgH);
			y += imgH + 14;
			y = table(X, y, CW, 0.34);
			font('normal', 10);
			y += 10;
			sl.forEach(function (ln) { doc.text(ln, W / 2, y, { align: 'center', baseline: 'top' }); y += 16; });
			signAndFoot();
		} else {
			var gap = 30, leftW = (CW - gap) / 2.1, rightW = CW - gap - leftW, rx = X + leftW + gap;
			var bodyTop = hb + 18;
			font('bold', 21);
			var tl2 = doc.splitTextToSize(d.work, rightW);
			font('normal', 10);
			var sl2 = doc.splitTextToSize(statement, rightW);
			var rH = 16.8 + tl2.length * 25.2 + 12 + tableHeight(rightW, 0.38) + 10 + sl2.length * 16;
			var imgH2 = Math.max(160, Math.min(H - 247.5, limit - bodyTop));
			var bodyH = Math.max(imgH2, rH);
			image(X, bodyTop + (bodyH - imgH2) / 2, leftW, imgH2);
			var yy = bodyTop + (bodyH - rH) / 2;
			font('bold', 9);
			caps('ORIGINAL WORK', rx, yy, 9, false);
			yy += 16.8;
			font('bold', 21);
			tl2.forEach(function (ln) { doc.text(ln, rx, yy, { baseline: 'top' }); yy += 25.2; });
			yy += 12;
			yy = table(rx, yy, rightW, 0.38);
			font('normal', 10);
			yy += 10;
			sl2.forEach(function (ln) { doc.text(ln, rx, yy, { baseline: 'top' }); yy += 16; });
			signAndFoot();
		}
	}

	function output(current, printing) {
		var lib = window.jspdf && window.jspdf.jsPDF;
		if (!lib) { return Promise.reject(new Error('The PDF maker did not load. Refresh the page and try again.')); }
		if (!state.photo) { return Promise.reject(new Error('Add a photograph of the work first.')); }
		var d = facts();
		return loadImage(state.photo.url).then(function (img) {
			if (session !== current) { return; }
			var land = state.orient === 'landscape';
			var doc = new lib({ unit: 'pt', format: state.paper === 'a4' ? 'a4' : 'letter', orientation: land ? 'landscape' : 'portrait' });
			doc.setProperties({ title: 'Certificate of Authenticity · ' + d.work, author: d.artist, creator: 'Signed · unfunded.ai' });
			var photo = toJpeg(img);
			if (printing) {
				return window.BoingPrint.print(doc, 1, function (page) { draw(page, d, photo, land); });
			}
			draw(doc, d, photo, land);
			var safe = d.work.replace(/[\\\/:*?"<>|]+/g, '').trim() || 'Artwork';
			doc.save('Certificate of Authenticity - ' + safe + '.pdf');
			if (session === current) { step('done'); }
		});
	}

	function clearSession() {
		session++;
		if (window.BoingPrint) window.BoingPrint.clear();
		printBtn.disabled = false;
		form.reset();
		FIELDS.forEach(function (key) {
			form.elements[key].value = '';
			form.elements[key].removeAttribute('aria-invalid');
		});
		photoInput.value = '';
		form.elements.unit.value = 'in';
		state.paper = 'letter';
		state.orient = 'portrait';
		press('data-cert-paper', state.paper);
		press('data-cert-orient', state.orient);
		busy(readyBtn, false);
		step('ready');
		status.textContent = hint;
		setPhoto(null);
	}

	form.addEventListener('submit', function (e) { e.preventDefault(); });
	form.querySelector('[data-cert-finish]').addEventListener('click', function () {
		if (!window.confirm('Clear the artwork, photograph and artist details from Signed? Any unsaved work will be lost. This cannot be undone. Downloaded PDFs and your original photograph will stay on this device.')) { return; }
		clearSession();
		status.textContent = 'Cleared. The preview shows the example again.';
	});

	/* A browser can restore a whole page, or refill fields after pageshow.
	   Leave tab switches and file pickers alone. Keep a returning page covered
	   until the browser has completed its history restoration. */
	var started = false;
	var restoreTimer;
	function beginWork() {
		started = true;
		if (status.textContent !== hint) { status.textContent = hint; }
	}
	form.addEventListener('input', beginWork);
	form.addEventListener('change', beginWork);
	form.addEventListener('click', beginWork, true);
	window.addEventListener('pagehide', function () {
		window.clearTimeout(restoreTimer);
		grid.classList.add('is-clearing');
		clearSession();
		started = false;
	});
	window.addEventListener('pageshow', function (e) {
		if (e.persisted || grid.classList.contains('is-clearing')) {
			grid.classList.add('is-clearing');
			clearSession();
			started = false;
		}
		restoreTimer = window.setTimeout(function () {
			if (!started) { clearSession(); }
			grid.classList.remove('is-clearing');
		}, 0);
	});
	clearSession();
})();
