import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { JobSeeker } from '@shared/models/applicant';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { InternalBenchmarkItem } from '@shared/models/internal-database.model';
import { Observable, OperatorFunction } from 'rxjs';
import { debounceTime, distinctUntilChanged, map, switchMap } from 'rxjs/operators';
import { CandidateSearchService } from 'src/app/modules/admin/talent-acquisition/candidate-search/services/candidate-search.service';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DEBOUNCE_TIME, NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';

@Component({
	selector: 'hyr-calculate-benchmark-form',
	templateUrl: './calculate-benchmark-form.component.html',
	styleUrls: ['./calculate-benchmark-form.component.scss'],
})
export class CalculateBenchmarkFormComponent implements OnInit {
	@Input() candidate!: JobSeeker;
	form!: FormGroup;
	internalBenchmarkResult: InternalBenchmarkItem[] = [];
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;
	projectLocation = new TextBox({
		key: 'project_location',
		label: 'talent_acquisition.location',
		config: {
			typeAheadOperatorFunction: this.getTypeAheadOperatorFunction('project_location'),
		},
	});
	projectName = new TextBox({
		key: 'project_name',
		label: 'talent_acquisition.project',
		config: {
			typeAheadOperatorFunction: this.getTypeAheadOperatorFunction('project_name'),
		},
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
		config: {
			typeAheadOperatorFunction: this.getTypeAheadOperatorFunction('position'),
		},
	});
	grade = new TextBox({
		key: 'grade',
		label: 'candidate_search.grade',
		config: {
			typeAheadOperatorFunction: this.getTypeAheadOperatorFunction('last_grade'),
		},
	});

	constructor(
		private candidateSearchService: CandidateSearchService,
		private inputGeneratorService: InputsGeneratorService,
		private ref: ChangeDetectorRef,
	) {}

	ngOnInit(): void {
		this.form = this.inputGeneratorService.generateFormGroup([
			this.projectLocation,
			this.projectName,
			this.jobTitle,
			this.grade,
		]);
		this.fillForm();
	}

	fillForm(): void {
		const jobDetails = this.candidate.internal_database_fields?.job_details;
		let latestProject = null;
		let latestLocation = null;
		if (jobDetails?.length) {
			jobDetails.sort(
				(item1, item2) =>
					new Date(item2.time?.from as any).getTime() - new Date(item1.time?.from as any).getTime(),
			);
			const latestJobDetailsItem = jobDetails?.[0];
			latestProject = latestJobDetailsItem?.project_name;
			latestLocation = latestJobDetailsItem?.project_location;
		}

		const workExperienceSorted = this.candidate.work_experiences.sort(
			(item1, item2) => new Date(item2.start_date).getTime() - new Date(item1.start_date).getTime(),
		);
		const latestJobTitle = workExperienceSorted[0]?.job;

		this.ref.detectChanges();
		this.form.patchValue({
			project_location: latestLocation,
			project_name: latestProject,
			functional_area: this.candidate.functional_area?._id,
			job_title: latestJobTitle,
			grade: this.candidate.internal_database_fields?.additional_info?.last_grade,
		});
	}

	calculateBenchmark(): void {
		const params = { ...this.form.value };
		// remove empty params
		Object.keys(params).forEach(key => {
			if (!params[key]) {
				delete params[key];
			}
		});
		this.candidateSearchService.calculateBenchmark(params).subscribe(data => {
			this.internalBenchmarkResult = data;
		});
	}

	getTypeAheadOperatorFunction(field: string): OperatorFunction<string, readonly string[]> {
		return (text$: Observable<string>) =>
			text$.pipe(
				debounceTime(DEBOUNCE_TIME),
				distinctUntilChanged(),
				switchMap(term => {
					return this.candidateSearchService.getSuggestions(term, field).pipe(
						map(data => {
							return data.map(option => option.key);
						}),
					);
				}),
			);
	}
}
