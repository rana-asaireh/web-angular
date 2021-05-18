import { apiPaths } from '@shared/api-paths';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { CheckListItem } from '@shared/models/stages.model';
import { Injectable } from '@angular/core';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';

@Injectable({
	providedIn: 'root',
})
export class ChecklistItemService {
	constructor(private http: HttpClient) {}

	getItemInput(item: CheckListItem): InputBase {
		if (item.document) {
			return new FileUpload({
				key: 'file',
				label: 'upload',
				validation: { required: true },
				config: {
					accept: '*',
					hideTopLabel: true,
				},
			});
		}

		return new Checkbox({
			key: item.name,
			value: false,
			label: '',
			config: {
				hideTopLabel: true,
			},
		});
	}

	updateChecklistItemValue(applicationId: string, params: any): Observable<any> {
		return this.http.put(
			apiPaths.admin.talentAcquisition.updateChecklistItem.replace('{id}', applicationId),
			params,
		);
	}
}
