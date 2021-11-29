import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DEBOUNCE_TIME, DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants';
import { JobSeeker } from '@shared/models/applicant';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Observable } from 'rxjs';
import { debounceTime, distinctUntilChanged, map, switchMap } from 'rxjs/operators';
import { CandidateSearchService } from 'src/app/modules/admin/talent-acquisition/candidate-search/services/candidate-search.service';

@Component({
	selector: 'hyr-calculate-benchmark-form',
	templateUrl: './calculate-benchmark-form.component.html',
	styleUrls: ['./calculate-benchmark-form.component.scss'],
})
export class CalculateBenchmarkFormComponent implements OnInit {
	@Input() candidate!: JobSeeker;

	form: FormGroup = new FormGroup({});
	location = new TextBox({
		key: 'location',
		label: 'talent_acquisition.location',
	});
	project = new TextBox({
		key: 'project',
		label: 'talent_acquisition.project',
	});
	functionalArea: DynamicInput = {
		key: 'functional_area',
		placeholder: '',
		label: 'talent_acquisition.functional_area',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		dropdown_values_key: DROPDOWN_VALUES.FUNCTIONAL_AREAS,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
		validations: {
			exists: false,
		},
	};
	jobTitle = new TextBox({
		key: 'job_title',
		label: 'talent_acquisition.job_title',
	});
	grade = new TextBox({
		key: 'grade',
		label: 'candidate_search.grade',
		config: {
			classes: 'w-100',
			typeAheadOperatorFunction: (text$: Observable<string>) =>
				text$.pipe(
					debounceTime(DEBOUNCE_TIME),
					distinctUntilChanged(),
					switchMap(term => {
						return this.candidateSearchService.getSuggestions(term, 'last_grade').pipe(
							map(data => {
								return data.map(option => option.key);
							}),
						);
					}),
				),
		},
	});

	constructor(
		private candidateSearchService: CandidateSearchService,
		private inputGeneratorService: InputsGeneratorService,
	) {}

	ngOnInit(): void {
		this.addFormControls();
		setTimeout(() => {
			this.fillForm();
		}, 0);
	}

	addFormControls(): void {
		this.form.addControl(this.location.key, this.inputGeneratorService.generateFormControl(this.location));
		this.form.addControl(this.project.key, this.inputGeneratorService.generateFormControl(this.project));
		this.form.addControl(this.jobTitle.key, this.inputGeneratorService.generateFormControl(this.jobTitle));
		this.form.addControl(this.grade.key, this.inputGeneratorService.generateFormControl(this.grade));
	}

	fillForm(): void {
		const jobDetails = this.candidate.internal_database_fields?.job_details;
		let latestProject = null;
		let latestLocation = null;
		if (jobDetails && jobDetails.length) {
			jobDetails.sort(
				(item1, item2) =>
					new Date(item2.time?.from as any).getTime() - new Date(item1.time?.from as any).getTime(),
			);
			const latestJobDetailsItem = jobDetails[0];
			latestProject = latestJobDetailsItem.project_name;
			latestLocation = latestJobDetailsItem.project_location;
		}

		const workExperienceSorted = this.candidate.work_experiences.sort(
			(item1, item2) => new Date(item2.start_date).getTime() - new Date(item1.start_date).getTime(),
		);
		const latestJobTitle = workExperienceSorted[0]?.job;

		this.form.patchValue({
			location: latestLocation,
			project: latestProject,
			functional_area: this.candidate.functional_area,
			job_title: latestJobTitle,
			grade: this.candidate.internal_database_fields?.additional_info?.last_grade,
		});
	}
}
