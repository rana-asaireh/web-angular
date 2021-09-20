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
				if (document?.getElementsByTagName('meta')?.namedItem(metaData.name)) {
					document
						?.getElementsByTagName('meta')
						?.namedItem(metaData.name)
						?.setAttribute('content', metaData.content ? metaData?.content : '');
				}
			});
		}
	}
}
