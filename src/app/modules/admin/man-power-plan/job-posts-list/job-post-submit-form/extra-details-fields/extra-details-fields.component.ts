import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { JobPostFieldService } from '../job-post-field/job-post-field.service';

@Component({
	selector: 'hyr-extra-details-fields',
	templateUrl: './extra-details-fields.component.html',
	styleUrls: ['./extra-details-fields.component.scss'],
})
export class ExtraDetailsFieldsComponent implements OnInit {
	extraDetailsFields: string[] = [
		'jobType',
		'jobStartDate',
		'jobExpiryDate',
		'countryOfTheJob',
		'cityOfTheJob',
		'sector',
		'functionalArea',
		'minimumEducation',
		'numberOfVacancies',
		'expectedMonthlySalary',
		'yearsOfExperienceFrom',
		'yearsOfExperienceTo',
	];
	extraDetailsFormGroup: FormGroup = new FormGroup({});

	constructor(public jobPostFieldService: JobPostFieldService) {}

	ngOnInit(): void {}
}
