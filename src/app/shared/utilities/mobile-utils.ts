export function isMobileView(): boolean {
	return (
		window.innerWidth <=
		Number(getComputedStyle(document.body).getPropertyValue('--breakpoint-lg').replace('px', ''))
	);
}
