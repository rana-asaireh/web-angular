export function print(params: { areaClassName: string }): void {
	if (params.areaClassName) {
		const form = document.getElementById(params.areaClassName)?.cloneNode(true);
		if (form) {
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
