/**
 * function used to extract cookie value
 *
 */
export const extractCookieValue = (cookieName: string, index: number) => {
	const value = `; ${document.cookie}`.match(`;\\s*${cookieName}=([^;]+)`);
	return value?.[index];
};
