export function print(params: { areaIdName: string }): void {
	if (params.areaIdName) {
		const form = document.getElementById(params.areaIdName)?.cloneNode(true) as HTMLElement;
		if (form) {
			if (params.areaIdName === 'evaluation-form') {
				form.querySelectorAll('.evaluation-category').forEach(evaluationCategory => {
					if (evaluationCategory instanceof HTMLElement) {
						evaluationCategory.className = evaluationCategory.className
							.replace('pb-4', 'pb-3')
							.replace('mb-4', 'mb-3');
					}
				});
				form.querySelectorAll('textarea').forEach(textarea => {
					if (textarea.value) {
						const newDiv = document.createElement('pre');
						newDiv.innerHTML = textarea.value;
						newDiv.style.height =
							parseInt(textarea.style.height.replace('px', ''), 10) <= 187 ? '187px' : '100%';
						newDiv.style.wordBreak = 'break-word';
						newDiv.style.overflow = 'hidden';
						newDiv.className = 'form-control';
						textarea.parentNode?.replaceChild(newDiv, textarea);
					}
				});
			}
			const oldBodyClass = document.body.className;
			document.body.className = 'bg-white';

			// Add hide-on-print to all direct body children
			const allBodyElements = document.querySelectorAll('body > *');
			allBodyElements.forEach(elem => (elem.className += ' hide-on-print'));

			// Create print div and append form
			const div = document.createElement('div');
			div.className = 'print-only';
			document.body.appendChild(div);
			div.appendChild(form);

			window.print();

			// Restore old element states
			document.body.className = oldBodyClass;
			div.remove();
			allBodyElements.forEach(elem => (elem.className = elem.className.replace('hide-on-print', '').trim()));
		}
	} else {
		window.print();
	}
}

export async function downloadPdf({ areaIdName }: { areaIdName: string }): Promise<Blob> {
	const DESKTOP_WIDTH = 1440;
	const element = document.getElementById(areaIdName);
	if (!element) {
		throw new Error(`Element with id ${areaIdName} not found`);
	}

	// Save original inline styles so we can restore them after capture
	const originalWidth = element.style.width;
	const originalMinWidth = element.style.minWidth;
	const originalMaxWidth = element.style.maxWidth;
	const originalBodyOverflow = document.body.style.overflow;

	// Force desktop-width layout regardless of actual window size.
	// IMPORTANT: We keep the element in normal document flow (no position:absolute)
	// so that flex/grid layout context from parent containers is preserved.
	// This ensures child elements (brackets, percentages, progress bars) stay
	// correctly positioned relative to each other.
	element.style.width = `${DESKTOP_WIDTH}px`;
	element.style.minWidth = `${DESKTOP_WIDTH}px`;
	element.style.maxWidth = `${DESKTOP_WIDTH}px`;

	// Hide body overflow to prevent scrollbar flash while element is temporarily wider
	document.body.style.overflow = 'hidden';

	let canvas: HTMLCanvasElement;
	try {
		canvas = await html2canvas(element, {
			scale: 1.5,
			useCORS: true,
			logging: false,
			windowWidth: DESKTOP_WIDTH,
			width: DESKTOP_WIDTH,
			ignoreElements: (el: any) => {
				// Skip elements known to use color() in Safari
				const style = window.getComputedStyle(el);
				return style.color.startsWith('color(') || style.backgroundColor.startsWith('color(');
			},
			onclone: (doc: any) => {
				// Sanitize all colors in the cloned document
				doc.querySelectorAll('*').forEach((el: Element) => {
					const htmlEl = el as HTMLElement;
					const computed = window.getComputedStyle(htmlEl);

					if (computed.color.startsWith('color(')) {
						htmlEl.style.color = '#000000';
					}
					if (computed.backgroundColor.startsWith('color(')) {
						htmlEl.style.backgroundColor = 'transparent';
					}
				});
			},
		});
	} finally {
		// Always restore original styles, even if html2canvas fails
		element.style.width = originalWidth;
		element.style.minWidth = originalMinWidth;
		element.style.maxWidth = originalMaxWidth;
		document.body.style.overflow = originalBodyOverflow;
	}

	const pdf = new jspdf.jsPDF('p', 'mm', 'a4', true);

	const pdfWidth = pdf.internal.pageSize.getWidth();
	const pdfHeight = pdf.internal.pageSize.getHeight();

	// Page margins in mm
	const MARGIN_MM = 10;
	const usableWidthMm = pdfWidth - 2 * MARGIN_MM;
	const usableHeightMm = pdfHeight - 2 * MARGIN_MM;

	// Calculate how many canvas pixels correspond to 1 mm on the PDF
	const pxPerMm = canvas.width / usableWidthMm;

	// How many canvas pixels fit on one page (vertically)
	const pageSliceHeightPx = Math.floor(usableHeightMm * pxPerMm);

	// --- Smart page-break detection ---
	// Instead of cutting at fixed heights (which slices through content),
	// scan the canvas near each break point for rows of background/whitespace
	// pixels and break there — between content elements.
	const slices = computeSmartSlices(canvas, pageSliceHeightPx);

	for (let i = 0; i < slices.length; i++) {
		if (i > 0) {
			pdf.addPage();
		}

		const { sourceY, sourceHeight } = slices[i];

		// Create a temporary canvas for this page slice
		const pageCanvas = document.createElement('canvas');
		pageCanvas.width = canvas.width;
		pageCanvas.height = sourceHeight;
		const ctx = pageCanvas.getContext('2d');
		if (ctx) {
			ctx.drawImage(canvas, 0, sourceY, canvas.width, sourceHeight, 0, 0, canvas.width, sourceHeight);
		}

		const pageImgData = pageCanvas.toDataURL('image/jpeg', 0.7);
		const sliceHeightMm = sourceHeight / pxPerMm;

		pdf.addImage(pageImgData, 'JPEG', MARGIN_MM, MARGIN_MM, usableWidthMm, sliceHeightMm, undefined, 'FAST');
	}

	return pdf.output('blob');
}

/**
 * Computes page slices with intelligent break-point detection.
 * Scans the canvas near each naive page boundary for rows of whitespace/background
 * pixels (gaps between content elements) and breaks there instead of blindly slicing.
 */
function computeSmartSlices(
	canvas: HTMLCanvasElement,
	maxSliceHeight: number,
): { sourceY: number; sourceHeight: number }[] {
	const slices: { sourceY: number; sourceHeight: number }[] = [];
	let currentY = 0;

	while (currentY < canvas.height) {
		const remaining = canvas.height - currentY;

		if (remaining <= maxSliceHeight) {
			// Last page — take whatever content is left
			slices.push({ sourceY: currentY, sourceHeight: remaining });
			break;
		}

		// Find the best break point near the naive page-end
		const naiveEnd = currentY + maxSliceHeight;
		// Search within 20% of the page height above the naive break
		const searchRange = Math.floor(maxSliceHeight * 0.2);
		const bestBreak = findWhitespaceBreak(canvas, naiveEnd, searchRange);

		const sliceHeight = bestBreak - currentY;
		slices.push({ sourceY: currentY, sourceHeight: sliceHeight });
		currentY = bestBreak;
	}

	return slices;
}

/**
 * Scans canvas rows from `targetY` upward (within `searchRange` pixels) looking
 * for a horizontal row where ≥ 95% of sampled pixels are background/whitespace.
 * Returns the Y coordinate of the best break point.
 * Falls back to `targetY` if no good break is found.
 */
function findWhitespaceBreak(canvas: HTMLCanvasElement, targetY: number, searchRange: number): number {
	const ctx = canvas.getContext('2d');
	if (!ctx) {
		return targetY;
	}

	const startY = Math.min(targetY, canvas.height - 1);
	const endY = Math.max(targetY - searchRange, 0);
	const regionHeight = startY - endY;

	if (regionHeight <= 0) {
		return targetY;
	}

	// Read all pixels in the search region at once (much faster than per-row)
	const imageData = ctx.getImageData(0, endY, canvas.width, regionHeight);
	const data = imageData.data;

	// Sample every Nth pixel per row for performance
	const sampleStep = Math.max(1, Math.floor(canvas.width / 150));
	const LIGHT_THRESHOLD = 230; // RGB value above which a pixel is "background"
	const ROW_THRESHOLD = 0.95; // 95% of samples must be light

	// Scan from targetY downward (localY = regionHeight-1) toward endY (localY = 0)
	for (let localY = regionHeight - 1; localY >= 0; localY--) {
		let lightPixels = 0;
		let totalSampled = 0;

		for (let x = 0; x < canvas.width; x += sampleStep) {
			const idx = (localY * canvas.width + x) * 4;
			const r = data[idx];
			const g = data[idx + 1];
			const b = data[idx + 2];
			totalSampled++;

			if (r > LIGHT_THRESHOLD && g > LIGHT_THRESHOLD && b > LIGHT_THRESHOLD) {
				lightPixels++;
			}
		}

		if (lightPixels / totalSampled >= ROW_THRESHOLD) {
			return endY + localY;
		}
	}

	// No whitespace row found — fall back to the naive position
	return targetY;
}
