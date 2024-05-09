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

	constructor(private jobSubmitServiceV2: JobSubmitV2Service) {}

	ngOnInit(): void {
		if (this.fieldGroup.dynamicFieldsApi) {
			this.utils.loadFieldsDynamically({ apiKey: this.fieldGroup.dynamicFieldsApi.apikey }).subscribe(data => {
				this.fieldGroup.primaryFields.push(...(data as JobSubmitField[]));
			});
		}
		console.log(this.fieldGroup);
		if (this.fieldGroup.dynamicFieldFromLocalFieldKey) {
			console.log('dynamicFieldFromLocalFieldKey', this.fieldGroup.dynamicFieldFromLocalFieldKey);
			console.log(
				this.jobSubmitServiceV2[this.fieldGroup.dynamicFieldFromLocalFieldKey].find((orgs: any) => {
					return orgs.id === this.form.value.org_structure;
				}),
			);
		}
	}
}
