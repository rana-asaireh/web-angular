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
	/*
    If noOfDays is not provided,it will be a session cookie and will be removed when the browser is closed ( not on tab close).
    If noOfDays is provided, it will be a persistent cookie until the specified number of days.
    */
	let expiresFlag = '';
	if (noOfDays) {
		const d = new Date();
		const noOfDaysInMs = noOfDays * 24 * 60 * 60 * 1000;
		d.setTime(d.getTime() + noOfDaysInMs);
		expiresFlag = `expires=${d.toUTCString()}`;
	}
	document.cookie = `${cookieName}=${value}; ${expiresFlag}; path=/`;
};

/**
 * function used to remove cookie
 *
 */

export const removeCookie = ({ cookieName }: { cookieName: string }) => {
	document.cookie = `${cookieName}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
};
