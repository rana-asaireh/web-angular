import { Component, Input, OnInit } from '@angular/core';
import { JobSubmitField, JobSubmitUtils } from '@shared/models/job-submit.model';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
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
	constructor(private fb: FormBuilder) {}
	get compositeFormArrays(): FormArray | undefined {
		if (this.schema?.key) {
			return this.form.controls?.[this.schema?.key] as FormArray;
		}
		return undefined;
	}

	ngOnInit(): void {
		if (this.schema && this.schema?.children) {
			this.form.addControl(this.schema?.key, new FormArray([]));
			const formArrayControls = {};
			// this.schema?.children?.map((child) =>{
			//     return formArrayControls[child.key] = [child.answer]
			// })

			this.schema.children.forEach(child => {
				formArrayControls[child.key] = [];
			});
			console.log(formArrayControls);

			(this.form.controls?.[this.schema.key] as FormArray).push(this.fb.group(formArrayControls));
		}
	}
}
