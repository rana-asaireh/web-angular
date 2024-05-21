import { Component, Input, OnInit } from '@angular/core';
import { JobSubmitField, JobSubmitUtils } from '@shared/models/job-submit.model';
import { FormArray, FormGroup } from '@angular/forms';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-job-submit-v2-composite',
	templateUrl: './job-submit-v2-composite.component.html',
	styleUrls: ['./job-submit-v2-composite.component.scss'],
})
export class JobSubmitV2CompositeComponent implements OnInit {
	@Input() jobSubmitV2Utils!: JobSubmitUtils;
	@Input() schema?: JobSubmitField;
	@Input() form!: FormGroup;
	@Input() websiteSettings!: WebsiteSettings;
	constructor() {}

	ngOnInit(): void {
		if (this.schema) {
			this.form.addControl(this.schema?.key, new FormArray([]));
		}
	}
}
