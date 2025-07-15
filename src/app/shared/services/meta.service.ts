import { Injectable } from '@angular/core';
import { Meta as NgMeta } from '@angular/platform-browser';
import { Meta } from '@shared/models/meta';

@Injectable({
	providedIn: 'root',
})
export class MetaService {
	constructor(private ngMeta: NgMeta) {}

	updateMeta(metaDataList: Meta[]): void {
		if (!metaDataList.length) {
			return;
		}

		metaDataList.forEach(({ name, content, property }: Meta) => {
			// Handle name-based meta tags
			if (name) {
				const meta = document.querySelector(`meta[name="${name}"]`);
				if (meta) {
					meta.setAttribute('content', content || '');
				} else {
					this.ngMeta.addTag({ name, content: content || '' });
				}
			}

			// Handle property-based meta tags
			if (property) {
				const propMeta = document.querySelector(`meta[property="${property}"]`);
				if (propMeta) {
					propMeta.setAttribute('content', content || '');
				} else {
					this.ngMeta.addTag({ property, content: content || '' });
				}
			}
		});
	}
}
