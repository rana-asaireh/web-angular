import { Component, Input, OnInit } from '@angular/core';
import { JobSubmitField, JobSubmitUtils, PrimaryFieldsGroups } from '@shared/models/job-submit.model';
import { FormGroup } from '@angular/forms';
import { JobSubmitV2Service } from '@v2/jobs-v2/job-submit-v2/services/job-submit-v2.service';

@Component({
	selector: 'hyr-job-submit-v2-field-group',
	templateUrl: './job-submit-v2-field-group.component.html',
	styleUrls: ['./job-submit-v2-field-group.component.scss'],
})
export class JobSubmitV2FieldGroupComponent implements OnInit {
	@Input() fieldGroup!: PrimaryFieldsGroups;
	@Input() form!: FormGroup;
	@Input() utils: JobSubmitUtils = this.jobSubmitServiceV2.utils;
	@Input() first!: boolean;

	constructor(public jobSubmitServiceV2: JobSubmitV2Service) {}

	ngOnInit(): void {
		if (this.fieldGroup.dynamicFieldsApi) {
			this.utils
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
		if (schema.actionChangedKey && this.jobSubmitServiceV2?.utils?.actionChanged?.[schema.actionChangedKey]) {
			this.jobSubmitServiceV2?.utils?.actionChanged?.[schema.actionChangedKey]({ $event, form: this.form });
		}
	}
}
