import { Injectable } from '@angular/core';
import { Meta as NgMeta } from '@angular/platform-browser';
import { Meta } from '@shared/models/meta';

@Injectable({
	providedIn: 'root',
})
export class MetaService {
	constructor(private ngMeta: NgMeta) {}

	updateMeta(metaDataList: Meta[]): void {
		if (metaDataList.length) {
			metaDataList.forEach((metaData: Meta) => {
				// Handle name-based meta tags
				if (metaData?.name) {
					const meta = document.querySelector(`meta[name="${metaData.name}"]`);
					if (meta) {
						meta.setAttribute('content', metaData.content || '');
					} else {
						// If meta tag doesn't exist, create it
						this.ngMeta.addTag({ name: metaData.name, content: metaData.content || '' });
					}
				}

				// Handle property-based meta tags (Open Graph, Twitter Cards, etc.)
				if (metaData?.property) {
					const property = document.querySelector(`meta[property="${metaData.property}"]`);
					if (property) {
						property.setAttribute('content', metaData.content || '');
					} else {
						// If property meta tag doesn't exist, create it
						this.ngMeta.addTag({ property: metaData.property, content: metaData.content || '' });
					}
				}
			});
		}
	}
}
