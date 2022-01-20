import { Injectable } from '@angular/core';
import { Meta } from '@shared/models/meta';

@Injectable({
	providedIn: 'root',
})
export class MetaService {
	constructor() {}

	updateMeta(metaDataList: Meta[]): void {
		if (metaDataList.length) {
			metaDataList.forEach((metaData: Meta) => {
				const meta: any = metaData?.name && document?.getElementsByTagName('meta')?.namedItem(metaData.name);
				if (metaData?.name && meta?.name) {
					meta?.setAttribute('content', metaData.content ? metaData?.content : '');
				}
				const property = document.querySelectorAll(
					`[property="${metaData?.property ? metaData?.property : 'og:' + metaData?.name}"]`,
				)?.[0];
				property?.setAttribute('content', metaData.content ? metaData?.content : '');
			});
		}
	}
}
