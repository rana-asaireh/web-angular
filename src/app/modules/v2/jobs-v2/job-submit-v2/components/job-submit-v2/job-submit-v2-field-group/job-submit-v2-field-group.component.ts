import { Component, Input, OnInit } from '@angular/core';
import { JobSubmitField, PrimaryFieldsGroups } from '@shared/models/job-submit.model';
import { FormGroup } from '@angular/forms';
import { JobSubmitV2Service } from '@v2/jobs-v2/job-submit-v2/services/job-submit-v2.service';

@Component({
	selector: 'hyr-job-submit-v2-field-group',
	templateUrl: './job-submit-v2-field-group.component.html',
	styleUrls: ['./job-submit-v2-field-group.component.scss'],
})
export class JobSubmitV2FieldGroupComponent implements OnInit {
	@Input() fieldGroup!: PrimaryFieldsGroups;
	@Input() jobSubmitForm!: FormGroup;
	@Input() jobSubmitServiceV2!: JobSubmitV2Service;
	@Input() first!: boolean;
	actionChangedFunction = this.jobSubmitServiceV2?.utils?.actionChanged;
	nonJobSubmitFieldTypes = ['editor', 'benefits', 'composite', 'languages'];

	constructor() {}

	ngOnInit(): void {
		if (this.fieldGroup.dynamicFieldsApi) {
			this.jobSubmitServiceV2.utils
				.loadFieldsDynamically({
					apiKey: this.fieldGroup.dynamicFieldsApi.apiKey,
					params: this.fieldGroup.dynamicFieldsApi.params ?? {},
					visibilityKey: this.fieldGroup.dynamicFieldsApi.visibilityKey,
					storeResponseInLocalKey: this.fieldGroup.dynamicFieldsApi.storeResponseInLocalKey,
				})
				.subscribe(data => {
					this.fieldGroup.primaryFields.push(...(data as JobSubmitField[]));
				});
		}
	}

	actionChanged({ $event, schema }: { $event: any; schema: JobSubmitField }): void {
		if (schema.actionChangedKey && this.actionChangedFunction?.[schema.actionChangedKey]) {
			this.actionChangedFunction?.[schema.actionChangedKey]({ $event, form: this.jobSubmitForm });
		}
	}
}
