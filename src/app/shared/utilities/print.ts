import jsPDF from 'jspdf';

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

	const canvas = await html2canvas(element, {
		scale: 1.5,
		useCORS: true,
		logging: false,
	});

	const imgData = canvas.toDataURL('image/jpeg', 0.7);
	const pdf = new jsPDF('p', 'mm', 'a4', true);

	const pdfWidth = pdf.internal.pageSize.getWidth();
	const pdfHeight = pdf.internal.pageSize.getHeight();

	// Calculate the scaled height of the image relative to the PDF width
	const imgProps = pdf.getImageProperties(imgData);
	const totalImgHeightInPdfMm = (imgProps.height * pdfWidth) / imgProps.width;

	let heightLeft = totalImgHeightInPdfMm;
	let position = 0;

	// First page
	pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, totalImgHeightInPdfMm, undefined, 'FAST');
	heightLeft -= pdfHeight;

	// Add subsequent pages if the content is longer than one page
	while (heightLeft > 0) {
		position = heightLeft - totalImgHeightInPdfMm; // Move the "y" axis up
		pdf.addPage();
		pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, totalImgHeightInPdfMm, undefined, 'FAST');
		heightLeft -= pdfHeight;
	}

	return pdf.output('blob');
}
