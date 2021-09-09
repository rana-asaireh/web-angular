import { ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { FormControl, FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { EducationLevel } from '@shared/models/education-levels.model';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { ListService } from '../../../../admin/dropdown-values/list/list.service';
import { apiPaths } from '@shared/api-paths';
import { CompleteRegistrationFormService } from '../../services/complete-registration-form.service';

@Component({
	selector: 'hyr-highest-education-form',
	templateUrl: './highest-education-form.component.html',
	styleUrls: ['./highest-education-form.component.scss'],
})
export class HighestEducationFormComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() sectionFormData: any;
	@Input() fields: any;
	@Output() selectedEducationChanged = new EventEmitter<any>();
	highestEducation: InputBase<string> = new Dropdown({
		key: 'highest_education',
		value: '',
		label: 'job_seeker.education_levels',
		placeholder: 'job_seeker.select',
		options: [],
		validation: {
			required: true,
		},
		config: {
			isSearchable: true,
			translationsPrefix: 'educationalLevels',
		},
	});

	constructor(
		private listService: ListService,
		private inputsGenerator: InputsGeneratorService,
		private ref: ChangeDetectorRef,
		private completeRegistrationFormService: CompleteRegistrationFormService,
	) {}

	ngOnInit(): void {
		this.getEducationQualificationsList();
	}

	ngOnChanges(): void {
		if (this.highestEducation.validation && this.fields[0]) {
			this.highestEducation.validation.required = this.fields[0].validations?.exists;
		}

		this.formGroup.addControl('highest_education', this.inputsGenerator.generateFormControl(this.highestEducation));

		if (this.completeRegistrationFormService.getFieldValue('highest_education', this.sectionFormData)?._id) {
			this.ref.detectChanges();
			this.highestEducationControl.patchValue(
				this.completeRegistrationFormService.getFieldValue('highest_education', this.sectionFormData)._id,
			);
			this.selectedEducationChanged.emit(
				this.completeRegistrationFormService.getFieldValue('highest_education', this.sectionFormData),
			);
		}
	}

	get highestEducationControl(): FormControl {
		return this.formGroup.get('highest_education') as FormControl;
	}

	getEducationQualificationsList(searchQuery: any = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.educationLevels,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				this.fillHighestEducationList(data.docs);
			});
	}

	fillHighestEducationList(sectorsList: EducationLevel[]): void {
		this.highestEducation.options = sectorsList.map(educationalQualification => {
			return {
				id: Number(educationalQualification.order),
				key: educationalQualification._id || '',
				value: educationalQualification.job_seeker || '',
			};
		});
	}

	dropDownChanged($event: any): void {
		const selectedEducation = $event.input.options.find((item: any) => {
			return item.key === $event.id;
		});

		this.selectedEducationChanged.emit(selectedEducation);
	}
}
