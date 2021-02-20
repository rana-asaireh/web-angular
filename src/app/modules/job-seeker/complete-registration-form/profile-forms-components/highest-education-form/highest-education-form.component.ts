import { Component, Input, OnInit } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { FormGroup } from '@angular/forms';
import { EducationLevelsService } from '../../../../admin/dropdown-values/education-levels/education-levels.service';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { EducationLevel } from '@shared/models/education-levels.model';

@Component({
	selector: 'hyr-highest-education-form',
	templateUrl: './highest-education-form.component.html',
	styleUrls: ['./highest-education-form.component.scss'],
})
export class HighestEducationFormComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() sectionFormData: any;
	highestEducation: InputBase<string> = new Dropdown({
		key: 'highest_education',
		value: '',
		label: 'job_seeker.highest_education',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			hideTopLabel: true,
		},
		validation: {
			required: true,
		},
	});
	constructor(
		private educationLevelsService: EducationLevelsService,
		private inputsGenerator: InputsGeneratorService,
	) {}

	ngOnInit(): void {
		this.formGroup.addControl('highest_education', this.inputsGenerator.generateFormControl(this.highestEducation));
		this.getEducationQualificationsList();
	}

	getEducationQualificationsList(searchQuery: any = ''): void {
		this.educationLevelsService
			.getEducationLevelsList({ name: searchQuery?.data?.term }, 'jobseeker')
			.subscribe((data: any) => {
				this.fillHighestEducationList(data.docs);
			});
	}

	fillHighestEducationList(sectorsList: EducationLevel[]): void {
		this.highestEducation.options = sectorsList.map((educationalQualification, index) => {
			return {
				id: index,
				key: educationalQualification._id,
				value: educationalQualification.name,
			};
		});
	}
}
