import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Level, OrgStructure } from '@shared/models/org-structure';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { removeSpaces } from '@shared/utilities/string';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { AdminsList } from '@shared/models/admin.model';
import { JobPostListService } from '../job-post-list.service';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
@Component({
	selector: 'hyr-job-post-submit-form',
	templateUrl: './job-post-submit-form.component.html',
	styleUrls: ['./job-post-submit-form.component.scss'],
})
export class JobPostSubmitFormComponent implements OnInit, OnChanges {
	@Input() isFullDetails = false;
	@Input() formInitialValue: any = null;
	@Input() form: FormGroup = new FormGroup({});
	@Input() orgStructureList: OrgStructure[] = [];
	@Input() adminList: AdminsList | null = null;
	@Input() recruitersList: AdminsList | null = null;
	title: InputBase<string> = new TextBox({
		key: 'title',
		label: 'man_power_plan.job_title',
		validation: { required: true },
	});
	orgStructure: InputBase<string> = new Dropdown({
		key: 'orgStructure',
		label: 'man_power_plan.org_structure',
		validation: { required: true },
	});
	approvers: InputBase<string> = new Dropdown({
		key: 'approvers',
		label: '',
		validation: { required: true },
	});
	recruiters: InputBase<string> = new Dropdown({
		key: 'recruiters',
		label: '',
		validation: { required: true },
		config: {
			hideTopLabel: true,
			multiple: true,
		},
	});
	numberOfVacancies: InputBase<number> = new TextBox({
		key: 'numberOfVacancies',
		type: 'number',
		label: 'man_power_plan.number_of_vacancies',
		validation: { required: true },
		config: {},
	});
	isBudgeted: InputBase<boolean> = new Radio<boolean>({
		key: 'budgeted',
		label: 'man_power_plan.budgeted',
		validation: { required: true },
		config: {},
		value: true,
	});
	notBudgeted: InputBase<boolean> = new Radio<boolean>({
		key: 'budgeted',
		label: 'man_power_plan.not_budgeted',
		validation: { required: true },
		config: {},
		value: false,
	});
	orgStructureLevelSchemas: Dropdown<{}>[] = [];
	selectedOrgStructure: OrgStructure | null = null;
	orgStructureLevelApproverSchemas: Dropdown<{}>[] = [];
	formInitialValueSet = false;
	orgStructureLevelHiringManagersSchemas: any[] = [];
	// TODO: should be set based on current user
	canEditHiringManagers = true;
	canEditApprovers = true;

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private fullNamePipe: FullNamePipe,
		private jobPostListService: JobPostListService,
	) {}

	ngOnInit(): void {
		this.form.addControl('orgStructure', this.inputsGenerator.generateFormControl(this.orgStructure));
		this.form.addControl('title', this.inputsGenerator.generateFormControl(this.title));
		this.form.addControl('recruiters', this.inputsGenerator.generateFormControl(this.recruiters));
		this.form.addControl('numberOfVacancies', this.inputsGenerator.generateFormControl(this.numberOfVacancies));
		this.form.addControl('budgeted', new FormControl(false));
		if (this.orgStructureList) {
			this.orgStructure.options = this.orgStructureList.map((orgStructure, index) => {
				return {
					key: orgStructure._id,
					value: orgStructure.name,
					id: index,
				};
			});
		}
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.orgStructureList && changes.orgStructureList.currentValue && this.orgStructureList) {
			this.orgStructure.options = this.orgStructureList.map((orgStructure, index) => {
				return {
					key: orgStructure._id,
					value: orgStructure.name,
					id: index,
				};
			});
		}
		if (changes.adminList && changes.adminList.currentValue) {
			this.addLevelApproversFormGroup();
		}
		if (changes.recruitersList && changes.recruitersList.currentValue) {
			this.setRecruitersInDropdown();
		}
		if (changes.formInitialValue && changes.formInitialValue.currentValue) {
			if (this.formInitialValue.orgStructure) {
				this.form.get('orgStructure')?.setValue(this.formInitialValue.orgStructure);
				this.onOrgStructureChange(this.formInitialValue.orgStructure);
				setTimeout(() => {
					this.form.patchValue(this.formInitialValue);
				});
				this.formInitialValueSet = true;
			}
		}
	}

	getLevelControlName(prefix: string, level: SalaryScaleLevel | Level): string {
		return prefix + removeSpaces(level.name) + level.order;
	}

	onOrgStructureChange(event: string): void {
		this.selectedOrgStructure =
			this.orgStructureList.find(orgStructure => {
				return orgStructure._id === event;
			}) || null;

		this.addLevelsFormGroup();
		this.addLevelApproversFormGroup();
		// TODO: if current user has the right permissions we need to allow him to edit hiring_managers
		this.addLevelHiringManagersFormGroup();
	}

	addLevelsFormGroup(): void {
		if (this.selectedOrgStructure) {
			// delete all orgStructureLevel controls
			this.form.removeControl('orgStructureLevels');
			// add level controls from the new selected ogr structure
			this.orgStructureLevelSchemas = [];
			const formGroup = {};
			this.selectedOrgStructure.levels.forEach(level => {
				const schema = new Dropdown({
					key: this.jobPostListService.getLevelControlName('orgStructureLevels', level),
					label: level.name,
					validation: { required: true },
					options: level.units.map((unit, unitIndex) => {
						return {
							id: unitIndex,
							key: unit._id || '',
							value: unit.name || '',
						};
					}),
				});
				this.orgStructureLevelSchemas.push(schema);
				formGroup[
					this.jobPostListService.getLevelControlName('orgStructureLevels', level)
				] = this.inputsGenerator.generateFormControl(schema);
			});
			const levelsFormControlsGroup = this.fb.group(formGroup);
			this.form.addControl('orgStructureLevels', levelsFormControlsGroup);
		}
	}

	addLevelApproversFormGroup(): void {
		if (this.selectedOrgStructure) {
			// delete all orgStructureLevel controls
			this.form.removeControl('orgStructureLevelApprovers');
			// add approvers controls from the new selected ogr structure
			this.orgStructureLevelApproverSchemas = [];
			const formGroup = {};
			this.selectedOrgStructure.levels.forEach(level => {
				const schema = new Dropdown({
					key: this.jobPostListService.getLevelControlName('orgStructureLevelApprovers', level),
					label: '',
					config: {
						multiple: true,
						hideTopLabel: true,
					},
					// here we need to filter approvers dropdown to show the selected
					options: this.adminList?.docs.map((admin, adminIndex) => {
						return {
							id: adminIndex,
							key: admin._id,
							value: this.fullNamePipe.transform(admin as any),
						};
					}),
				});
				this.orgStructureLevelApproverSchemas.push(schema);
				formGroup[
					this.jobPostListService.getLevelControlName('orgStructureLevelApprovers', level)
				] = this.inputsGenerator.generateFormControl(schema);
			});
			const levelsFormControlsGroup = this.fb.group(formGroup);
			this.form.addControl('orgStructureLevelApprovers', levelsFormControlsGroup);
		}
	}
	addLevelHiringManagersFormGroup(): void {
		if (this.selectedOrgStructure) {
			// delete all orgStructureLevel controls
			this.form.removeControl('orgStructureLevelHiringManagers');
			// add approvers controls from the new selected ogr structure
			this.orgStructureLevelHiringManagersSchemas = [];
			const formGroup = {};
			this.selectedOrgStructure.levels.forEach(level => {
				const schema = new Dropdown({
					key: this.jobPostListService.getLevelControlName('orgStructureLevelHiringManagers', level),
					label: '',
					config: {
						multiple: true,
						hideTopLabel: true,
					},
					// here we need to filter approvers dropdown to show the selected
					options: this.adminList?.docs.map((admin, adminIndex) => {
						return {
							id: adminIndex,
							key: admin._id,
							value: this.fullNamePipe.transform(admin as any),
						};
					}),
				});
				this.orgStructureLevelHiringManagersSchemas.push(schema);
				formGroup[
					this.jobPostListService.getLevelControlName('orgStructureLevelHiringManagers', level)
				] = this.inputsGenerator.generateFormControl(schema);
			});
			const levelsFormControlsGroup = this.fb.group(formGroup);
			this.form.addControl('orgStructureLevelHiringManagers', levelsFormControlsGroup);
		}
	}

	get orgStructureSalaryScaleLevels(): FormGroup {
		return this.form.controls.salaryScaleLevels as FormGroup;
	}
	get orgStructureLevelControlLevels(): FormGroup {
		return this.form.controls.orgStructureLevels as FormGroup;
	}

	get orgStructureLevelControlLevelApprover(): FormGroup {
		return this.form.controls.orgStructureLevelApprovers as FormGroup;
	}

	get orgStructureLevelHiringManagers(): FormGroup {
		return this.form.controls.orgStructureLevelHiringManagers as FormGroup;
	}

	onOrgStructureLevelUnitSelected(level: Level): void {
		// here we need to set the selected approver in the approvers list in the corresponding level
		const selectedUnitId = this.orgStructureLevelControlLevels.get(
			this.jobPostListService.getLevelControlName('orgStructureLevels', level),
		)?.value;
		const selectedUnit = level.units.find(unit => {
			return unit._id === selectedUnitId;
		});
		if (selectedUnit) {
			this.orgStructureLevelControlLevelApprover
				.get(this.jobPostListService.getLevelControlName('orgStructureLevelApprovers', level))
				?.setValue(selectedUnit?.approvers?.map((approver: any) => approver._id));

			this.orgStructureLevelHiringManagers
				.get(this.jobPostListService.getLevelControlName('orgStructureLevelHiringManagers', level))
				?.setValue(selectedUnit?.hiring_managers?.map((approver: any) => approver._id));
		}
	}

	getLevelSelectedUint(level: Level): any {
		return this.form
			.get('orgStructureLevels')
			?.get(this.jobPostListService.getLevelControlName('orgStructureLevels', level))?.value;
	}

	getLevelSelectedUnitApprovers(level: Level): string {
		const selectedUnitId = this.getLevelSelectedUint(level);
		if (selectedUnitId) {
			const unit = level.units.find(u => {
				return u._id === selectedUnitId;
			});
			return (unit?.approvers || [])
				.map(approver => {
					return this.fullNamePipe.transform(approver);
				})
				.join(',');
		}
		return '';
	}
	getLevelSelectedUnitHiringManagers(level: Level): string {
		const selectedUnitId = this.getLevelSelectedUint(level);
		if (selectedUnitId) {
			const unit = level.units.find(u => {
				return u._id === selectedUnitId;
			});
			return (unit?.hiring_managers || [])
				.map(approver => {
					return this.fullNamePipe.transform(approver);
				})
				.join(',');
		}
		return '';
	}

	onSubmit(): void {}

	setRecruitersInDropdown(): void {
		this.recruiters.options = this.recruitersList?.docs.map((recruiter, index) => {
			return {
				key: recruiter._id,
				id: index,
				value: this.fullNamePipe.transform(recruiter as any),
			};
		});
	}
}
