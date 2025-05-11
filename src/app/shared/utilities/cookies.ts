/**
 * function used to set cookie value
 *
 */

export const setCookieValue = ({
	cookieName,
	value,
	noOfDays,
}: {
	cookieName: string;
	value: string;
	noOfDays?: number;
}) => {
	let expirationTime = '';
	if (noOfDays) {
		const d = new Date();
		d.setTime(d.getTime() + noOfDays);
		expirationTime = `expires=${d.toUTCString()}`;
	}
	document.cookie = `${cookieName}=${value}; ${expirationTime}; path=/`;
};

/**
 * function used to remove cookie
 *
 */

export const removeCookie = ({ cookieName }: { cookieName: string }) => {
	document.cookie = `${cookieName}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
};
