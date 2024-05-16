import { Component, Input, OnInit } from '@angular/core';
import { JobSubmitField, JobSubmitUtils, PrimaryFieldsGroups } from '@shared/models/job-submit.model';
import { FormGroup } from '@angular/forms';
import { JobSubmitV2Service } from '@v2/jobs-v2/job-submit-v2/services/job-submit-v2.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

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
	@Input() websiteSettings!: WebsiteSettings;

	constructor(public jobSubmitServiceV2: JobSubmitV2Service) {}

	ngOnInit(): void {
		if (this.fieldGroup.dynamicFieldsApi) {
			this.utils.loadFieldsDynamically({ apiKey: this.fieldGroup.dynamicFieldsApi.apiKey }).subscribe(data => {
				console.log(data);
				this.fieldGroup.primaryFields.push(...(data as JobSubmitField[]));
			});
		}
	}

	dropdownChanged({ $event, schema }: { $event: any; schema: JobSubmitField }): void {
		if (schema.dropdownChangedKey && this.jobSubmitServiceV2?.utils?.dropDownChanged?.[schema.dropdownChangedKey]) {
			this.jobSubmitServiceV2?.utils?.dropDownChanged?.[schema.dropdownChangedKey]({ $event, form: this.form });
		}
	}
}
