import { InputBase } from '@shared/components/form-inputs/input-base';
import { CheckListItem } from '@shared/models/stages.model';
import { Injectable } from '@angular/core';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';

@Injectable({
	providedIn: 'root',
})
export class ChecklistItemService {
	constructor() {}

	getItemInput(item: CheckListItem): InputBase {
		if (item.document) {
			return new FileUpload({
				key: 'file',
				label: 'upload',
				validation: { required: false },
				config: {
					accept: '*',
					hideTopLabel: true,
					fileUploadType: 'with-button',
					showPreviewContainer: false,
				},
			});
		}

		return new Checkbox({
			key: item.name,
			value: false,
			label: item.name,
			config: {
				hideTopLabel: true,
			},
		});
	}
}
