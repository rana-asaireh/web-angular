import { Component, Input, OnInit } from '@angular/core';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { FormGroup } from '@angular/forms';
import { HiringProgramService } from '@v2/hiring-program/services/hiring-program.service';
import { SalaryScaleService } from '@modules/admin/offer-settings/salary-scale/service/salary-scale.service';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { MatchingFormula } from '@shared/models/hiring-programs.model';

@Component({
	selector: 'hyr-hiring-program-compare-from-job-post',
	templateUrl: './hiring-program-compare-from-job-post.component.html',
	styleUrls: ['./hiring-program-compare-from-job-post.component.scss'],
})
export class HiringProgramCompareFromJobPostComponent implements OnInit {
	@Input() hiringProgramFormGroup = new FormGroup({});
	@Input() matchingFormula?: MatchingFormula;

	jobPostDropdown: DynamicInput = {
		key: 'jobpost_dropdown',
		label: 'settings.hiring_program.job_post_dropdown',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
		config: { removeControllerOnDestroy: true },
		validations: { exists: true },
	};
	comparisonOrder: DynamicInput = {
		key: 'comparison_order',
		label: 'settings.hiring_program.comparison_order',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		config: { removeControllerOnDestroy: true },
		options: [],
		validations: { exists: true },
	};
	salaryScaleLevel: DynamicInput = {
		key: 'salary_scale_level',
		label: 'settings.hiring_program.salary_scale_level',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
		config: { removeControllerOnDestroy: true },
		validations: { exists: true },
	};
	jobPostDropdownValue?: string;

	constructor(private hiringProgramService: HiringProgramService, private salaryScaleService: SalaryScaleService) {}

	ngOnInit(): void {
		this.generateJobPostDropdownOptions();
		this.getDependentFieldsAnswers();
		this.assignJobPostDropdownValueAndPrepareDependentFields();
	}

	assignJobPostDropdownValueAndPrepareDependentFields() {
		this.jobPostDropdownValue = this.getJobPostDropdownAnswer();
		if (this.canShowSalaryScaleUnitsDependentFields()) {
			this.assignSalaryScaleLevelsInputOptions();
		}
	}

	getDependentFieldsAnswers() {
		this.comparisonOrder = { ...this.comparisonOrder, answer: [`${this.matchingFormula?.comparison_order || ''}`] };
		this.salaryScaleLevel = {
			...this.salaryScaleLevel,
			answer: [`${this.matchingFormula?.salary_scale_level || ''}`],
		};
	}

	generateJobPostDropdownOptions() {
		const jobPostDropdownAnswer = this.getJobPostDropdownAnswer();
		this.jobPostDropdown = {
			...this.jobPostDropdown,
			options: this.hiringProgramService.getCompareWithJobPostInputOptions(),
			answer: [`${jobPostDropdownAnswer}`],
		};
	}

	getJobPostDropdownAnswer() {
		return this.matchingFormula?.jobpost_dropdown || '';
	}

	jobPostDropdownChanged({ dropdownValue }: { dropdownValue: string }) {
		this.jobPostDropdownValue = dropdownValue;
		this.assignSalaryScaleLevelsInputOptions();
	}

	assignSalaryScaleLevelsInputOptions() {
		this.salaryScaleService.getSalaryScaleLevels().subscribe(salaryScaleLevels => {
			this.salaryScaleLevel = {
				...this.salaryScaleLevel,
				options: this.generateSalaryScaleLevelsOptions({ salaryScaleLevels }),
			};
		});
	}

	generateSalaryScaleLevelsOptions({ salaryScaleLevels }: { salaryScaleLevels: SalaryScaleLevel[] }) {
		return salaryScaleLevels.map(
			({ _id, name: option }): Option => {
				return {
					_id,
					option,
				};
			},
		);
	}

	canShowSalaryScaleUnitsDependentFields() {
		return this.jobPostDropdownValue === 'extra_details.salary_scale_units';
	}
}
