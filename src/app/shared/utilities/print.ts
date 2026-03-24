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
	const element = document.getElementById(areaIdName);
	if (!element) {
		throw new Error(`Element with id ${areaIdName} not found`);
	}
	// Dynamic imports to reduce initial bundle size
	const [html2canvas, jsPDF] = await Promise.all([
		import('html2canvas').then(module => module.default),
		import('jspdf').then(module => module.default),
	]);

	const canvas = await html2canvas(element, {
		scale: 1.5, // Slightly reduced scale
		useCORS: true,
		logging: false,
	});

	// Use JPEG with 70-80% quality for a massive size reduction
	const imgData = canvas.toDataURL('image/jpeg', 0.7);

	const pdf = new jsPDF({
		orientation: 'p',
		unit: 'mm',
		format: 'a4',
		compress: true, // Enable internal PDF compression
	});

	const imgProps = pdf.getImageProperties(imgData);
	const pdfWidth = pdf.internal.pageSize.getWidth();
	const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

	// Use 'FAST' alias to speed up the rendering process
	pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
	const pdfBlob = pdf.output('blob');
	return pdfBlob;
}
