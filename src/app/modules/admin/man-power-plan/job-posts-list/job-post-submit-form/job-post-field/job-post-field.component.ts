import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { JobPostFieldService } from './job-post-field.service';

@Component({
	selector: 'hyr-job-post-field',
	templateUrl: './job-post-field.component.html',
	styleUrls: ['./job-post-field.component.scss'],
})
export class JobPostFieldComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() fieldName = '';
	@Output() dropDownSearch = new EventEmitter();
	@Output() dropdownChanged = new EventEmitter();
	@Output() radioUpdated = new EventEmitter();
	@Output() textBoxUpdated = new EventEmitter();
	inputSchema: InputBase = {
		value: '',
		controlType: '',
		key: '',
		label: '',
		placeholder: '',
		validation: {},
		type: '',
		options: [],
		config: {},
	};
	constructor(
		public jobPostFieldService: JobPostFieldService,
		private inputsGeneratorService: InputsGeneratorService,
	) {}

	ngOnInit(): void {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.fieldName && changes.fieldName.currentValue) {
			this.inputSchema = this.jobPostFieldService.generateInputFieldSchema(this.fieldName);
			this.formGroup.addControl(
				this.fieldName,
				this.inputsGeneratorService.generateFormControl(this.inputSchema),
			);
		}
	}
}
