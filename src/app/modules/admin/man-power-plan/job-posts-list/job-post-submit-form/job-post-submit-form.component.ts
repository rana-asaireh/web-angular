import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Level, OrgStructure, OrgStructureDocs } from '@shared/models/org-structure';
import { SalaryRangeUnit, SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { removeSpaces } from '@shared/utilities/string';
import { combineLatest } from 'rxjs';
import { SalaryScaleService } from '../../../offer-settings/salary-scale/service/salary-scale.service';
import { OrgStructureService } from '../../../org-structure/service/org-structure.service';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { OrgStructureUnitsService } from '../../../org-structure/org-structure-units/services/org-structure-units.service';
import { AdminsList } from '@shared/models/admin.model';
@Component({
	selector: 'hyr-job-post-submit-form',
	templateUrl: './job-post-submit-form.component.html',
	styleUrls: ['./job-post-submit-form.component.scss'],
})
export class JobPostSubmitFormComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});
	jobTitle: InputBase<string> = new TextBox({
		key: 'jobTitle',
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

	salaryScaleLevelSchemas: Dropdown<{}>[] = [];
	orgStructureLevelSchemas: Dropdown<{}>[] = [];
	salaryScaleLevels: SalaryScaleLevel[] = [];
	salaryScaleUnits: SalaryRangeUnit[] = [];
	orgStructureList: OrgStructureDocs | null = null;
	selectedOrgStructure: OrgStructure | null = null;
	orgStructureLevelApproverSchemas: Dropdown<{}>[] = [];
	adminList: AdminsList | null = null;

	constructor(
		private salaryScaleService: SalaryScaleService,
		private orgStructureService: OrgStructureService,
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private fullNamePipe: FullNamePipe,
		private orgStructureUnitsService: OrgStructureUnitsService,
	) {}

	ngOnInit(): void {
		this.form.addControl('orgStructure', this.inputsGenerator.generateFormControl(this.orgStructure));
		this.form.addControl('jobTitle', this.inputsGenerator.generateFormControl(this.jobTitle));
		combineLatest([
			this.salaryScaleService.getSalaryScaleLevels(),
			this.salaryScaleService.getSalaryScaleUnits(),
			this.orgStructureService.getAll({ limit: 1000 }),
			this.orgStructureUnitsService.getAdmins(1000),
		]).subscribe(([levels, units, orgStructureList, adminList]) => {
			this.salaryScaleLevels = levels;
			this.salaryScaleUnits = units;
			this.orgStructureList = orgStructureList;
			this.adminList = adminList;
			this.orgStructure.options = orgStructureList.docs.map((orgStructure, index) => {
				return {
					key: orgStructure._id,
					value: orgStructure.name,
					id: index,
				};
			});
			this.addSalaryLevelsToForm();
		});
	}
	// build and populate update form with data
	addSalaryLevelsToForm(): void {
		if (this.salaryScaleLevels?.length) {
			this.salaryScaleLevelSchemas = this.salaryScaleLevels.map(level => {
				return new Dropdown({
					key: this.getLevelControlName('salaryScaleLevels', level),
					label: level.name,
					validation: { required: true },
					options: level.units.map((unit, unitIndex) => {
						return {
							id: unitIndex,
							key: unit._id,
							value: unit.name,
						};
					}),
				});
			});
			this.salaryScaleLevels.forEach((level, index) => {
				this.form.addControl(
					this.getLevelControlName('salaryScaleLevels', level),
					this.inputsGenerator.generateFormControl(this.salaryScaleLevelSchemas[index]),
				);
			});
		}
	}

	getLevelControlName(prefix: string, level: SalaryScaleLevel | Level): string {
		return prefix + removeSpaces(level.name) + level.order;
	}

	onOrgStructureChange(event: string): void {
		this.selectedOrgStructure =
			this.orgStructureList?.docs.find(orgStructure => {
				return orgStructure._id === event;
			}) || null;

		this.addLevelsFromGroup();
		this.addLevelApproversFromGroup();
	}

	addLevelsFromGroup(): void {
		if (this.selectedOrgStructure) {
			// delete all orgStructureLevel controls
			this.form.removeControl('orgStructureLevels');
			// add level controls from the new selected ogr structure
			this.orgStructureLevelSchemas = [];
			const formGroup = {};
			this.selectedOrgStructure.levels.forEach(level => {
				const schema = new Dropdown({
					key: this.getLevelControlName('orgStructureLevels', level),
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
					this.getLevelControlName('orgStructureLevels', level)
				] = this.inputsGenerator.generateFormControl(schema);
			});
			const levelsFormControlsGroup = this.fb.group(formGroup);
			this.form.addControl('orgStructureLevels', levelsFormControlsGroup);
		}
	}

	addLevelApproversFromGroup(): void {
		if (this.selectedOrgStructure) {
			// delete all orgStructureLevel controls
			this.form.removeControl('orgStructureLevelApprovers');
			// add approvers controls from the new selected ogr structure
			this.orgStructureLevelApproverSchemas = [];
			const formGroup = {};
			this.selectedOrgStructure.levels.forEach(level => {
				const schema = new Dropdown({
					key: this.getLevelControlName('orgStructureLevelApprovers', level),
					label: '',
					validation: { required: true },
					options: [],
				});
				this.orgStructureLevelApproverSchemas.push(schema);
				formGroup[
					this.getLevelControlName('orgStructureLevelApprovers', level)
				] = this.inputsGenerator.generateFormControl(schema);
			});
			const levelsFormControlsGroup = this.fb.group(formGroup);
			this.form.addControl('orgStructureLevelApprovers', levelsFormControlsGroup);
		}
	}

	get orgStructureLevelControlLevels(): any {
		return this.form.controls.orgStructureLevels;
	}

	get orgStructureLevelControlLevelApprover(): any {
		return this.form.controls.orgStructureLevelApprovers;
	}

	onSalaryScaleLevelChanged(index: number): void {
		console.log(index);
	}

	onOrgStructureLevelChanged(index: number): void {
		// here we need to filter approvers dropdown to show the selected
		this.orgStructureLevelApproverSchemas[index].options = this.adminList?.docs.map((admin, adminIndex) => {
			return {
				id: adminIndex,
				key: admin._id,
				value: this.fullNamePipe.transform(admin as any),
			};
		});
	}

	getLevelSelectedUint(level: Level): any {
		return this.form.get('orgStructureLevels')?.get(this.getLevelControlName('orgStructureLevels', level))?.value;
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
}
