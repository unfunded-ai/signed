/* Free certificate of authenticity maker · /certificate/
 * Signed · unfunded.ai/signed/ (13 Dec 2026). Live preview, US Letter or A4, portrait or landscape, then a vector PDF
 * drawn in the browser. No account, no email, nothing sent anywhere.
 */
(function () {
	'use strict';

	var C = window.MSW_CERT || {};
	var S = C.sample || {};
	/* (21 Dec 2026) the Spanish page (/es/signed/) makes a Spanish certificate: labels, messages, preview and PDF */
	var ES = (document.documentElement.lang || '').slice(0, 2) === 'es';
	var L = ES ? {
		doc: 'Certificado de autenticidad', kicker: 'Obra original', work: 'Obra', inv: 'Inventario', year: 'Año', medium: 'Técnica',
		materials: 'Materiales', dims: 'Medidas', artist: 'Artista', by: ' de ', onCert: ', en un certificado de autenticidad',
		stmt: 'Este documento certifica que la obra descrita arriba es una obra original de ', place: 'Lugar y fecha', date: 'Fecha', inch: 'pulg.',
		letter: 'Carta', portrait: 'Vertical', landscape: 'Horizontal',
		noPhoto: 'Todavía no hay fotografía', addPhoto: 'Agregar fotografía', replace: 'Cambiar',
		badType: 'Usa una fotografía JPEG o PNG.', tooBig: 'Esa fotografía pesa más de 25 MB. Usa una copia más pequeña.',
		unread: 'No se pudo leer ese archivo como fotografía. Prueba con otro JPEG o PNG.',
		fill: 'Primero llena ', and: ' y ', names: { work: 'el título', year: 'el año', medium: 'la técnica', h: 'la altura', w: 'el ancho', artist: 'tu nombre', date: 'la fecha' },
		kept: ' La fotografía que agregaste antes se queda.',
		numbers: 'La altura, el ancho y la profundidad deben ser números mayores que cero, como 24, 24.5 o 24 1/2.',
		needPhoto: 'Primero agrega una fotografía de la obra.',
		noPrint: 'No se pudo abrir la ventana de impresión. Descarga el PDF para imprimir tu certificado.',
		making: 'Haciendo el PDF', noLib: 'El creador de PDF no cargó. Actualiza la página e inténtalo de nuevo.',
		file: 'Certificado de autenticidad', fallback: 'Obra',
		confirm: '¿Borrar de Signed la obra, la fotografía y los datos del artista? Lo que no hayas guardado se perderá. No se puede deshacer. Los PDF que descargaste y tu fotografía original se quedan en este dispositivo.',
		cleared: 'Listo. La vista previa vuelve a mostrar el ejemplo.'
	} : {
		doc: 'Certificate of Authenticity', kicker: 'Original work', work: 'Artwork', inv: 'Inventory', year: 'Year', medium: 'Medium',
		materials: 'Materials', dims: 'Dimensions', artist: 'Artist', by: ' by ', onCert: ', on a certificate of authenticity',
		stmt: 'This document certifies that the work described above is an original artwork by ', place: 'Place and date', date: 'Date', inch: 'in',
		letter: 'US Letter', portrait: 'Portrait', landscape: 'Landscape',
		noPhoto: 'No photograph yet', addPhoto: 'Add photograph', replace: 'Replace',
		badType: 'Use a JPEG or PNG photograph.', tooBig: 'That photograph is over 25 MB. Use a smaller copy.',
		unread: 'That file could not be read as a photograph. Try another JPEG or PNG.',
		fill: 'Fill in ', and: ' and ', names: { work: 'the title', year: 'the year', medium: 'the medium', h: 'the height', w: 'the width', artist: 'your name', date: 'the date' },
		kept: ' The photograph you added before stays.',
		numbers: 'Height, width and depth take numbers above zero, like 24, 24.5 or 24 1/2.',
		needPhoto: 'Add a photograph of the work first.',
		noPrint: 'The print window could not open. Download the PDF to print your certificate.',
		making: 'Making the PDF', noLib: 'The PDF maker did not load. Refresh the page and try again.',
		file: 'Certificate of Authenticity', fallback: 'Artwork',
		confirm: 'Clear the artwork, photograph and artist details from Signed? Any unsaved work will be lost. This cannot be undone. Downloaded PDFs and your original photograph will stay on this device.',
		cleared: 'Cleared. The preview shows the example again.'
	};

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
	/* (31 Dec 2026) a typed size: 30, 30.5, 30,5, 30 1/2, 30-1/2, 30½ or ½. n is the number, 0 when it is not one; text is how it prints:
	   just as typed, never rounded. A fraction prints as 30 1/2, and its space never breaks over two lines. */
	function sizeOf(v) {
		var t = String(v == null ? '' : v).replace(/[\u00BC-\u00BE\u2150-\u215E]/g, function (c) { return ' ' + c.normalize('NFKD'); })
			.replace(/\u2044/g, '/').replace(/[\u00A0\u2000-\u200A\u202F]/g, ' ').replace(/[\u2010-\u2015]/g, '-').trim();
		if (/^\d+([.,]\d+)?$/.test(t)) { return { n: parseFloat(t.replace(',', '.')), text: t }; }
		var m = /^(?:(\d+)(?:\s+|\s*-\s*))?(\d+)\s*\/\s*(\d+)$/.exec(t);
		if (!m || !+m[2] || +m[2] >= +m[3]) { return { n: 0, text: t }; }
		return { n: (+m[1] || 0) + m[2] / m[3], text: (+m[1] ? +m[1] + '\u00A0' : '') + +m[2] + '/' + +m[3] };
	}
	function dims(h, w, d, unit) {
		var p = [h, w, d].filter(function (v) { return v !== '' && v != null; }).map(function (v) { return sizeOf(v).text; });
		return p.length ? p.join(' × ') + ' ' + (unit === 'cm' ? 'cm' : L.inch) : '';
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
		m.imageSample = !state.photo;
		m.mixed = any;   // (22 Dec 2026) once the artist types, what is still the sample shows pale, so no one takes Alex Rowan for their own
		return m;
	}

	function v(x) { return x.s ? '<span class="is-sample">' + esc(x.t) + '</span>' : esc(x.t); }

	/* Top left: the artist in black, then studio and website, smaller, in grey.
	   Bottom: a blank line to sign (artist name under it) and the place and date, printed on its line. */
	function renderCert(m) {
		var rows = [[L.work, m.work]];
		if (m.inventory.t) { rows.push([L.inv, m.inventory]); }
		rows.push([L.year, m.year], [L.medium, m.medium]);
		if (m.materials.t) { rows.push([L.materials, m.materials]); }
		rows.push([L.dims, m.dims], [L.artist, m.artist]);
		var place = [m.city, m.date].filter(function (x) { return x.t; });
		var placeLabel = (!m.date.t || m.city.t) ? L.place : L.date;
		var cls = 'coa coa--' + state.paper + (state.orient === 'landscape' ? ' coa--land' : '') + (m.mixed ? ' coa--mixed' : '');
		var h = '<div class="' + cls + '" data-coa>';
		h += '<div class="coa__head"><div><p class="coa__artist">' + v(m.artist) + '</p>';
		if (m.studio.t || m.web.t) {
			h += '<div class="coa__sub">';
			if (m.studio.t) { h += '<p>' + v(m.studio) + '</p>'; }
			if (m.web.t) { h += '<p>' + v(m.web) + '</p>'; }
			h += '</div>';
		}
		h += '</div><div class="coa__right"><p class="coa__doc">' + L.doc + '</p>';
		if (m.inventory.t) { h += '<p class="coa__inv">' + L.inv + ' ' + v(m.inventory) + '</p>'; }
		h += '</div></div><div class="coa__body"><div class="coa__media">';
		if (m.image) { h += '<img' + (m.imageSample ? ' class="is-sample"' : '') + ' src="' + esc(m.image) + '" alt="' + esc(m.work.t + (m.artist.t ? L.by + m.artist.t : '') + L.onCert) + '">'; }
		h += '</div><div class="coa__text"><p class="coa__kicker">' + L.kicker + '</p><p class="coa__name">' + v(m.work) + '</p><table class="coa__facts"><tbody>';
		rows.forEach(function (r) { h += '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + v(r[1]) + '</td></tr>'; });
		h += '</tbody></table><p class="coa__stmt">' + L.stmt + v(m.artist) + '.</p></div></div>';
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
		label.textContent = (state.paper === 'a4' ? 'A4' : L.letter) + ' · ' + (state.orient === 'landscape' ? L.landscape : L.portrait);
		fitPreview();
	}

	form.addEventListener('input', function (e) {
		if (e.target && e.target.name) {
			e.target.removeAttribute('aria-invalid');
			render();
		}
	});
	form.addEventListener('change', function (e) {
		if (e.target && e.target.name === 'unit') { keypad(); render(); }
	});
	/* (31 Dec 2026) inches get the full keyboard: a phone's number pad has no space and no / for 30 1/2 */
	function keypad() {
		['h', 'w', 'd'].forEach(function (k) {
			if (val('unit') === 'cm') { form.elements[k].setAttribute('inputmode', 'decimal'); } else { form.elements[k].removeAttribute('inputmode'); }
		});
	}
	keypad();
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
		photoName.textContent = state.photo ? state.photo.name : L.noPhoto;
		photoLabel.textContent = state.photo ? L.replace : L.addPhoto;
		photoErr('');
		thumb.parentNode.classList.toggle('has-photo', !!state.photo);
		render();
	}
	/* (21 Dec 2026) a file that is not a readable photograph is refused when it is picked, with the message in the photograph row */
	var photoRow = form.querySelector('.cert-photo');
	var photoMsg = document.createElement('p');
	photoMsg.className = 'cert-photo__err';
	photoMsg.setAttribute('role', 'alert');
	if (photoRow) { photoRow.insertAdjacentElement('afterend', photoMsg); }   // its own line under the row, readable on a phone
	function photoErr(t) { photoMsg.textContent = t || ''; }
	photoInput.addEventListener('change', function () {
		var f = photoInput.files && photoInput.files[0];
		if (!f) { return; }
		function no(t) { photoInput.value = ''; photoErr(t + (state.photo ? L.kept : '')); }
		if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { no(L.badType); return; }
		if (f.size > 25 * 1024 * 1024) { no(L.tooBig); return; }
		var url = URL.createObjectURL(f), test = new Image();
		test.onload = function () { URL.revokeObjectURL(url); say(''); setPhoto(f); };
		test.onerror = function () { URL.revokeObjectURL(url); no(L.unread); };
		test.src = url;
	});

	/* ---------- Steps: ready, done. No email, no code: the PDF downloads at once. ---------- */
	function say(t) { msg.textContent = t || ''; }
	function step(name) { get.setAttribute('data-cert-step', name); say(''); }
	function busy(btn, on, text) {
		if (on) { btn.setAttribute('data-label', btn.textContent); btn.textContent = text; btn.disabled = true; }
		else { btn.textContent = btn.getAttribute('data-label') || btn.textContent; btn.disabled = false; }
	}

	function checkReady() {
		var first = null, missing = [];
		REQUIRED.forEach(function (k) {
			var el = form.elements[k];
			if (!val(k)) { el.setAttribute('aria-invalid', 'true'); missing.push(L.names[k]); if (!first) { first = el; } }
		});
		if (first) {
			/* (21 Dec 2026) name only what is missing: "Fill in the title first." */
			var list = missing.length > 1 ? missing.slice(0, -1).join(', ') + L.and + missing[missing.length - 1] : missing[0];
			say(L.fill + list + (ES ? '.' : ' first.'));
			first.focus({ preventScroll: true });
			return false;
		}
		var bad = ['h', 'w', 'd'].filter(function (k) { return val(k) && !sizeOf(val(k)).n; });
		if (bad.length) {
			bad.forEach(function (k) { form.elements[k].setAttribute('aria-invalid', 'true'); });
			say(L.numbers);
			form.elements[bad[0]].focus({ preventScroll: true });
			return false;
		}
		if (!state.photo) {
			say(L.needPhoto);
			photoInput.focus({ preventScroll: true });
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
			if (current === session) say(L.noPrint);
		} finally {
			if (current === session) printBtn.disabled = false;
		}
	});
	readyBtn.addEventListener('click', function () {
		if (!checkReady()) { return; }
		busy(readyBtn, true, L.making);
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
			i.onerror = function () { rej(new Error(L.unread)); };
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
	/* (21 Dec 2026) the PDF's letters cannot draw emoji; they are left out of the PDF instead of printing as junk */
	var WIN = '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ', MAP = { 'Ł': 'L', 'ł': 'l', 'Đ': 'D', 'đ': 'd', '№': 'No.', 'ı': 'i', 'Ħ': 'H', 'ħ': 'h', 'ß': 'ß' };
	function latin(t) {   // (21 Dec 2026) letters outside the PDF's Western set become their plain form (Ł to L, ź to z, № to No.)
		return Array.from(t).map(function (c) {
			if (c.charCodeAt(0) < 256 || WIN.indexOf(c) >= 0) { return c; }
			if (MAP[c]) { return MAP[c]; }
			var b = c.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
			return b.length && b.charCodeAt(0) < 256 ? b : '';
		}).join('');
	}
	function clean(t) { return latin(String(t || '').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\u{1F1E6}-\u{1F1FF}\u{E0020}-\u{E007F}]/gu, '').replace(/\s{2,}/g, ' ').trim()); }
	function facts() {
		var f = {
			work: val('work'), year: val('year'), inventory: val('inventory'), medium: val('medium'), materials: val('materials'),
			dims: dims(val('h'), val('w'), val('d'), val('unit')), artist: val('artist'), studio: val('studio'), web: val('web'),
			city: val('city'), date: val('date')
		};
		Object.keys(f).forEach(function (k) { f[k] = clean(f[k]); });
		return f;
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
		var rows = [[L.work, d.work]];
		if (d.inventory) { rows.push([L.inv, d.inventory]); }
		rows.push([L.year, d.year], [L.medium, d.medium]);
		if (d.materials) { rows.push([L.materials, d.materials]); }
		rows.push([L.dims, d.dims], [L.artist, d.artist]);
		var FS = 10, LH = 15;   // table and statement size; only very long facts make them smaller (21 Dec 2026)
		function tableHeight(w, th) {
			font('normal', FS);
			var hgt = 0;
			rows.forEach(function (r) { hgt += Math.max(1, doc.splitTextToSize(String(r[1] || ''), w - w * th - 12).length) * LH + 6; });
			return hgt;
		}
		function table(x, y, w, th) {
			var thW = w * th;
			rows.forEach(function (r) {
				font('normal', FS);
				var lines = doc.splitTextToSize(String(r[1] || ''), w - thW - 12);
				font('bold', FS, MUTE);
				doc.text(r[0], x + 6, y + 5, { baseline: 'top' });
				font('normal', FS);
				lines.forEach(function (ln, i) { doc.text(ln, x + thW + 6, y + 5 + i * LH, { baseline: 'top' }); });
				y += Math.max(1, lines.length) * LH + 6;
				line(x, y, x + w, y, 0.75, RULE);
			});
			return y;
		}
		var statement = L.stmt + d.artist + '.';

		/* Header: the artist in black capitals, then studio and website, smaller, in grey */
		/* (21 Dec 2026) wrap() measures the letter spacing too, so a long name never runs into the heading on the right;
		   web addresses break after / . or -, never inside a word */
		function wrap(t, w, sp, url) {
			var parts = url ? String(t).split(/(?<=[\/.\-])|(?=\s)/) : String(t).split(/(?<=-)|(?=\s)/), out = [], cur = '';
			function wid(x) { return doc.getTextWidth(x) + sp * Math.max(0, x.length - 1); }
			parts.forEach(function (p) {
				var next = cur ? cur + p : p.replace(/^\s+/, '');
				if (!cur || wid(next) <= w) { cur = next; return; }
				out.push(cur.trim()); cur = p.replace(/^\s+/, '');
			});
			if (cur) out.push(cur.trim());
			var res = [];
			out.forEach(function (ln) { if (wid(ln) <= w) { res.push(ln); } else { doc.splitTextToSize(ln, w / (1 + sp / 5)).forEach(function (x) { res.push(x); }); } });
			return res;
		}
		var leftMax = CW - 300, y = top;
		font('bold', 10.5);
		wrap(d.artist.toUpperCase(), leftMax, 2).forEach(function (ln) { doc.setCharSpace(2); doc.text(ln, X, y, { baseline: 'top' }); y += 14; });
		doc.setCharSpace(0);
		var sub = [[d.studio, false], [d.web, true]].filter(function (x) { return x[0]; });
		if (sub.length) {
			y += 3.75;
			font('normal', 8.25, MUTE);
			sub.forEach(function (s) {
				wrap(s[0], leftMax, 0.26, s[1]).forEach(function (ln) { doc.setCharSpace(0.26); doc.text(ln, X, y, { baseline: 'top' }); y += 12.4; });
			});
			doc.setCharSpace(0);
		}
		font('bold', 21);
		doc.text(L.doc, R, top, { align: 'right', baseline: 'top' });
		var ry = top + 29;
		if (d.inventory) { font('normal', 12); wrap(L.inv + ' ' + d.inventory, 270, 0, true).forEach(function (ln) { doc.text(ln, R, ry, { align: 'right', baseline: 'top' }); ry += 17; }); }
		var hb = Math.max(top + 55, Math.max(y, ry) + 13);
		line(X, hb, R, hb, 1.5, INK);

		/* Bottom block, anchored to the page: the footer sits on the bottom margin (same as the top),
		   the signature and date lines above it, and at least 56pt of clear paper above the lines. */
		var footTop = H - top - 9.5;
		var fy = footTop - 8;
		var sy = fy - 43;
		var limit = sy - 56;
		var place = [d.city, d.date].filter(Boolean).join(', ');
		var placeLabel = (!d.date || d.city) ? L.place : L.date;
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
			doc.splitTextToSize(d.artist, colW).slice(0, 2).forEach(function (ln, i) { doc.text(ln, X, sy + 4 + i * 11, { baseline: 'top' }); });
			doc.text(placeLabel, dx, sy + 4, { baseline: 'top' });
			font('normal', 8);
			// (19 Dec 2026) no credit line printed on the certificate; the space at the foot stays, so the layout is unchanged
		}

		/* (21 Dec 2026) a long title gets a smaller size so the photograph keeps its room and nothing reaches the signature lines */
		var TS = 21, tl, above;
		if (!land) {
			var sl, STEPS = [[21, 10], [19, 10], [17, 10], [15, 10], [13, 10], [13, 9], [13, 8], [13, 7]];
			for (var si = 0; si < STEPS.length; si++) {
				TS = STEPS[si][0]; FS = STEPS[si][1]; LH = FS * 1.5;
				font('normal', FS); sl = doc.splitTextToSize(statement, CW);
				font('bold', TS);
				tl = doc.splitTextToSize(d.work, CW);
				above = hb + 18 + 16.8 + tl.length * TS * 1.2 + 14 + 14 + tableHeight(CW, 0.34) + 10 + sl.length * LH * 16 / 15;
				if (limit - above >= (si < 5 ? 200 : 110)) break;
			}
			var imgH = Math.max(110, Math.min(H - 522, limit - above));
			y = hb + 18;
			font('bold', 9);
			caps(L.kicker.toUpperCase(), W / 2, y, 9, true);
			y += 16.8;
			font('bold', TS);
			tl.forEach(function (ln) { doc.text(ln, W / 2, y, { align: 'center', baseline: 'top' }); y += TS * 1.2; });
			y += 14;
			image(X, y, CW, imgH);
			y += imgH + 14;
			y = table(X, y, CW, 0.34);
			font('normal', FS);
			y += 10;
			sl.forEach(function (ln) { doc.text(ln, W / 2, y, { align: 'center', baseline: 'top' }); y += LH * 16 / 15; });
			signAndFoot();
		} else {
			var gap = 30, leftW = (CW - gap) / 2.1, rightW = CW - gap - leftW, rx = X + leftW + gap;
			var bodyTop = hb + 18;
			var sl2, tl2, rH, STEPS2 = [[21, 10], [19, 10], [17, 10], [15, 10], [13, 10], [13, 9], [13, 8], [13, 7]];
			for (var sj = 0; sj < STEPS2.length; sj++) {
				TS = STEPS2[sj][0]; FS = STEPS2[sj][1]; LH = FS * 1.5;
				font('normal', FS); sl2 = doc.splitTextToSize(statement, rightW);
				font('bold', TS);
				tl2 = doc.splitTextToSize(d.work, rightW);
				rH = 16.8 + tl2.length * TS * 1.2 + 12 + tableHeight(rightW, 0.38) + 10 + sl2.length * LH * 16 / 15;
				if (bodyTop + rH <= limit + 16) break;   // at least 40pt of clear paper above the signature lines
			}
			var imgH2 = Math.max(80, Math.min(H - 247.5, limit - bodyTop));
			var bodyH = Math.max(imgH2, rH);
			image(X, bodyTop + (bodyH - imgH2) / 2, leftW, imgH2);
			var yy = bodyTop + (bodyH - rH) / 2;
			font('bold', 9);
			caps(L.kicker.toUpperCase(), rx, yy, 9, false);
			yy += 16.8;
			font('bold', TS);
			tl2.forEach(function (ln) { doc.text(ln, rx, yy, { baseline: 'top' }); yy += TS * 1.2; });
			yy += 12;
			yy = table(rx, yy, rightW, 0.38);
			font('normal', FS);
			yy += 10;
			sl2.forEach(function (ln) { doc.text(ln, rx, yy, { baseline: 'top' }); yy += LH * 16 / 15; });
			signAndFoot();
		}
	}

	// unfunded.ai counts openings, PDFs and prints: the page asks for one empty address, and nothing you typed is in it.
	// Only on unfunded.ai: a copy of this app anywhere else counts nothing.
	function useCount(w){if(/(^|\.)unfunded\.ai$/.test(location.hostname))try{new Image().src='/'+w;}catch(e){}}
	useCount('opened/signed');
	function output(current, printing) {
		var lib = window.jspdf && window.jspdf.jsPDF;
		if (!lib) { return Promise.reject(new Error(L.noLib)); }
		if (!state.photo) { return Promise.reject(new Error(L.needPhoto)); }
		var d = facts();
		return loadImage(state.photo.url).then(function (img) {
			if (session !== current) { return; }
			var land = state.orient === 'landscape';
			var doc = new lib({ unit: 'pt', format: state.paper === 'a4' ? 'a4' : 'letter', orientation: land ? 'landscape' : 'portrait' });
			doc.setProperties({ title: L.doc + ' · ' + d.work, author: d.artist, creator: 'Signed · unfunded.ai' });
			var photo = toJpeg(img);
			if (printing) {
				useCount('count/signed-print');
				return window.BoingPrint.print(doc, 1, function (page) { draw(page, d, photo, land); });
			}
			draw(doc, d, photo, land);
			var safe = d.work.replace(/[\\\/:*?"<>|]+/g, '').replace(/\s+/g, ' ').trim() || L.fallback;
			if (safe.length > 60) { safe = safe.slice(0, 60).replace(/\s+\S*$/, '').replace(/(\s+(de|del|la|el|los|las|y|en|a|the|of|and|in|on|at|for|to|by))+$/i, '').replace(/[\s.,;:\-]+$/, '') || safe.slice(0, 60); }   // (21 Dec 2026) a short file name
			doc.save(L.file + ' - ' + safe + '.pdf');
			useCount('count/signed-pdf');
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
		if (!window.confirm(L.confirm)) { return; }
		clearSession();
		status.textContent = L.cleared;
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
