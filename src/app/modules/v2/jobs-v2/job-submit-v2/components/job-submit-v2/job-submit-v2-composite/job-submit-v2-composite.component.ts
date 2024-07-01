import { Component, Input, OnInit } from '@angular/core';
import { JobSubmitField, JobSubmitUtils } from '@shared/models/job-submit.model';
import { FormArray, FormGroup } from '@angular/forms';
import { JobSubmitV2Service } from '@v2/jobs-v2/job-submit-v2/services/job-submit-v2.service';

@Component({
	selector: 'hyr-job-submit-v2-composite',
	templateUrl: './job-submit-v2-composite.component.html',
	styleUrls: ['./job-submit-v2-composite.component.scss'],
})
export class JobSubmitV2CompositeComponent implements OnInit {
	@Input() jobSubmitV2Utils!: JobSubmitUtils;
	@Input() schema?: JobSubmitField;
	@Input() form!: FormGroup;

	constructor(public jobSubmitV2Service: JobSubmitV2Service) {}

	get compositeFormArrays(): FormArray | undefined {
		if (this.schema?.key) {
			return this.form.controls?.[this.schema?.key] as FormArray;
		}
		return undefined;
	}

	ngOnInit(): void {
		this.assignFormArray();
	}

	assignFormArray() {
		if (this.schema && this.schema?.children) {
			this.form.addControl(this.schema?.key, new FormArray([]));
			if (this.schema.compositeFieldAnswer) {
				for (const answer of this.schema.compositeFieldAnswer) {
					this.jobSubmitV2Utils?.composite?.addControlToFormArray({
						schema: this.schema,
						form: this.form.controls?.[this.schema.key] as FormArray,
						answer,
					});
				}
			}
		}
	}
}
