import * as url from 'url';
import { Router } from '@angular/router';

export function getClickableLink(link: string): string {
	return link?.startsWith('http://') || link?.startsWith('https://') ? link : `http://${link}`;
}

export function getCurrentUrl(router: Router): string {
	let currentUrl = url.parse(router.url)?.pathname || '';
	router.events.subscribe(() => {
		currentUrl = url.parse(router.url)?.pathname || '';
	});
	return currentUrl;
}

//TODO:: Remove after removing old design from master.
export function getAlpha(): string {
	return window.location.pathname.includes('/alpha') ? '/alpha' : '';
}

//TODO:: Remove after removing old design from master.
export function removeAlpha(path: string): string {
	return path.replace('/alpha/', '');
}
