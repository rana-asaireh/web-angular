import { Injectable } from '@angular/core';

@Injectable({
	providedIn: 'root',
})
export class EditorService {
	constructor() {}

	formatBulletDirection(htmlInput: HTMLElement | null = null): void {
		const html = htmlInput ? htmlInput : document.getElementsByClassName('ck-content')[0];
		const ckContentBullets = (html.getElementsByTagName('ul') as unknown) as any;
		for (const ckContentBulletsKey of ckContentBullets) {
			if (ckContentBulletsKey?.getElementsByTagName('li')[0]?.style.textAlign === 'right') {
				ckContentBulletsKey.style.direction = 'rtl';
			} else {
				ckContentBulletsKey.style.direction = 'ltr';
			}
		}
	}
}
