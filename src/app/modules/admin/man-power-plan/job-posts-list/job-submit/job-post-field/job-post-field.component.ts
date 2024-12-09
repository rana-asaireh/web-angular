import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { JobPostField } from '@shared/models/job-post.model';
import { JobPostFieldService } from './job-post-field.service';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LANGUAGE } from '@shared/constants/website-settings';
import { CONTROLLER_TYPES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-job-post-field',
	templateUrl: './job-post-field.component.html',
	styleUrls: ['./job-post-field.component.scss'],
})
export class JobPostFieldComponent implements OnChanges, OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() field: JobPostField | null = null;
	@Input() visibilityField: Checkbox | null = null;
	@Output() dropDownSearch = new EventEmitter();
	@Output() dropdownChanged = new EventEmitter();
	@Output() dropdownScrolledToEnd = new EventEmitter();
	@Output() dropdownScrolled = new EventEmitter();
	@Output() radioUpdated = new EventEmitter();
	@Output() textBoxUpdated = new EventEmitter();
	@Output() checkboxUpdated = new EventEmitter();
	@Output() dateUpdated = new EventEmitter();
	@Output() jobExpiryDateSchemaCreated = new EventEmitter();
	@Output() jobJoiningDateSchemaCreated = new EventEmitter();
	@Output() jobRequestEndDateSchemaCreated = new EventEmitter();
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
	inputSchemas: InputBase[] = [];
	isCurrentLanguageArabic = false;
	LANGUAGE = LANGUAGE;
	CONTROLLER_TYPES = CONTROLLER_TYPES;

	constructor(
		public jobPostFieldService: JobPostFieldService,
		private inputsGeneratorService: InputsGeneratorService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.isCurrentLanguageArabic = this.currentUserService.getCurrentLanguage() === LANGUAGE.AR;
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.field?.currentValue) {
			// here we have two fields related such as date from / to
			if (this.field?.children) {
				this.field?.children.forEach((fieldKey: JobPostField, index: number) => {
					if (fieldKey.key) {
						this.inputSchemas.push(this.jobPostFieldService.generateInputFieldSchema(fieldKey));
						// keep form value
						if (this.inputSchemas?.[0].key === 'joiningDate') {
							this.jobJoiningDateSchemaCreated.emit(this.inputSchemas[0]);
						}
						this.inputSchemas[index].value = this.formGroup.value[fieldKey.key];
						this.formGroup.addControl(
							fieldKey.key,
							this.inputsGeneratorService.generateFormControl(this.inputSchemas[index]),
						);
					}
				});
			} else if (this.field && this.field.key) {
				this.inputSchema = this.jobPostFieldService.generateInputFieldSchema(this.field);
				// keep form value
				this.inputSchema.value = this.formGroup.value[this.field.key];
				this.formGroup.addControl(
					this.field?.key || '',
					this.inputsGeneratorService.generateFormControl(this.inputSchema),
				);
				if (this.field.key === 'jobExpiryDate') {
					this.jobExpiryDateSchemaCreated.emit(this.inputSchema);
				}
				if (this.field.key === 'jobRequestEndDate') {
					this.jobRequestEndDateSchemaCreated.emit(this.inputSchema);
				}
			}
		}
	}

	textBoxChanged(event: any, schema: any): void {
		this.textBoxUpdated.emit({ event, schema });
	}
}
