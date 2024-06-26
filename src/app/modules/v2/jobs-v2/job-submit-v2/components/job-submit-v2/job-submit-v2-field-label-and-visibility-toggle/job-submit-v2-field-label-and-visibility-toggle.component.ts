import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { JobSubmitField } from '@shared/models/job-submit.model';
import { JobSubmitV2Service } from '@v2/jobs-v2/job-submit-v2/services/job-submit-v2.service';

@Component({
	selector: 'hyr-job-submit-v2-field-label-and-visibility-toggle',
	templateUrl: './job-submit-v2-field-label-and-visibility-toggle.component.html',
	styleUrls: ['./job-submit-v2-field-label-and-visibility-toggle.component.scss'],
})
export class JobSubmitV2FieldLabelAndVisibilityToggleComponent implements OnInit {
	@Input() schema!: JobSubmitField;
	@Input() formGroup!: FormGroup;
	@Input() jobSubmitServiceV2!: JobSubmitV2Service;
	visibilitySchema?: DynamicInput;

	constructor() {}

	ngOnInit(): void {
		this.visibilitySchema = this.jobSubmitServiceV2.createVisibilitySchema({ schema: this.schema });
		console.log(this.visibilitySchema);
	}
}
