/**
 * function used to set cookie value
 *
 */

export const setCookieValue = ({
	cookieName,
	value,
	expires,
}: {
	cookieName: string;
	value: string;
	expires: string;
}) => {
	document.cookie = cookieName + '=' + value + ';' + expires + ';path=/';
};
