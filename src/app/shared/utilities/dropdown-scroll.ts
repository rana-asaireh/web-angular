export function isScrolledNearEndBy(scrollContainer: any, lastScroll: number, value = 370): boolean {
	if (scrollContainer?.scrollTop && scrollContainer?.scrollHeight) {
		if (scrollContainer?.scrollTop < lastScroll) {
			// scrolled up
			lastScroll = scrollContainer?.scrollTop;
			return false;
		}
		lastScroll = scrollContainer?.scrollTop;
		if (scrollContainer?.scrollHeight - scrollContainer?.scrollTop <= value) {
			// here we're somewhere near the end (by value)
			return true;
		}
	}
	return false;
}
