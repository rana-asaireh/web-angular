export function getClickableLink(link: string): string {
	return link?.startsWith('http://') || link?.startsWith('https://') ? link : `http://${link}`;
}
