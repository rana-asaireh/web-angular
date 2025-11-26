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

	jobPostDropdown?: DynamicInput;
	comparisonOrder?: DynamicInput;
	jobLevelMismatchComparisonOrder?: DynamicInput;
	salaryScaleLevel?: DynamicInput;
	jobPostDropdownValue?: string;
	canShowDependentField = false;
	constructor(private hiringProgramService: HiringProgramService, private salaryScaleService: SalaryScaleService) {}

	ngOnInit(): void {
		this.jobPostDropdownValue = this.matchingFormula?.jobpost_dropdown || '';
		this.generateJobPostDropdownOptions({ jobPostDropdownAnswer: this.jobPostDropdownValue });
		this.generateComparisonOrderInput();
		this.generateSalaryScaleLevel({});
		this.assignJobPostDropdownValueAndPrepareDependentFields();
		this.canShowDependentField = this.canShowSalaryScaleUnitsDependentFields();
	}

	assignJobPostDropdownValueAndPrepareDependentFields() {
		if (this.canShowSalaryScaleUnitsDependentFields()) {
			this.assignSalaryScaleLevelsInputOptions();
		}
	}

	generateComparisonOrderInput() {
		this.comparisonOrder = {
			key: 'comparison_order',
			label: 'settings.hiring_program.comparison_order',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			config: { removeControllerOnDestroy: true },
			options: [],
			validations: { exists: true },
			answer: [`${this.matchingFormula?.comparison_order ?? ''}`],
		};

		this.jobLevelMismatchComparisonOrder = {
			key: 'job_level_mismatch_comparison_order',
			label: 'settings.hiring_program.job_level_mismatch_comparison_order',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			config: { removeControllerOnDestroy: true },
			options: [],
			validations: { exists: true },
			answer: [`${this.matchingFormula?.job_level_mismatch_comparison_order ?? ''}`],
		};
	}

	generateSalaryScaleLevel({ salaryScaleLevels }: { salaryScaleLevels?: SalaryScaleLevel[] }) {
		this.salaryScaleLevel = {
			key: 'salary_scale_level',
			label: 'settings.hiring_program.salary_scale_level',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: salaryScaleLevels ? this.generateSalaryScaleLevelsOptions({ salaryScaleLevels }) : [],
			config: { removeControllerOnDestroy: true },
			validations: { exists: true },
			answer: [`${this.matchingFormula?.salary_scale_level || ''}`],
		};
	}

	generateJobPostDropdownOptions({ jobPostDropdownAnswer }: { jobPostDropdownAnswer?: string }) {
		this.jobPostDropdown = {
			key: 'jobpost_dropdown',
			label: 'settings.hiring_program.job_post_dropdown',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			config: { removeControllerOnDestroy: true },
			validations: { exists: true },
			options: this.hiringProgramService.getCompareWithJobPostInputOptions(),
			answer: [`${jobPostDropdownAnswer}`],
		};
	}

	jobPostDropdownChanged({ dropdownValue }: { dropdownValue: string }) {
		this.jobPostDropdownValue = dropdownValue;
		this.canShowDependentField = this.canShowSalaryScaleUnitsDependentFields();
		this.assignSalaryScaleLevelsInputOptions();
	}

	assignSalaryScaleLevelsInputOptions() {
		this.salaryScaleService.getSalaryScaleLevels().subscribe(salaryScaleLevels => {
			this.generateSalaryScaleLevel({ salaryScaleLevels });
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
