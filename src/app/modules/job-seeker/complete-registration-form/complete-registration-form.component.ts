import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ExperienceLevelsService } from '../../admin/dropdown-values/experience-levels/experience-levels.service';
import { ExperienceLevel } from '../../../shared/models/experience-levels.model';

@Component({
	selector: 'hyr-complete-registration-form',
	templateUrl: './complete-registration-form.component.html',
	styleUrls: ['./complete-registration-form.component.scss'],
})
export class CompleteRegistrationFormComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	experiencesLevels: ExperienceLevel[] = [];
	wizardSteps = [
		{ isDisabled: false, isActive: true },
		{ isDisabled: true, isActive: false },
		{ isDisabled: true, isActive: false },
	];

	fields = [{ first_name: '' }, { last_name: '' }, { birth_date: '' }];
	constructor(private experienceLevelsService: ExperienceLevelsService) {}

	ngOnInit(): void {
		// this.getWorkExperiencesList();
	}

	onSubmit(): void {
		console.log(this.formGroup);
		console.log(this.formGroup.value);
	}

	getWorkExperiencesList(): void {
		this.experienceLevelsService.getExperienceLevelsList().subscribe((data: any) => {
			this.experiencesLevels = data.docs;
		});
	}
}
