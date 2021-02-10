import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { OrgStructureDocs } from '@shared/models/org-structure';
import { SalaryRangeUnit, SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { removeSpaces } from '@shared/utilities/string';
import { combineLatest } from 'rxjs';
import { SalaryScaleService } from '../../../offer-settings/salary-scale/service/salary-scale.service';
import { OrgStructureService } from '../../../org-structure/service/org-structure.service';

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

	level: InputBase<string> = new Dropdown({
		key: 'level',
		label: 'settings.org_structure.unit.levels',
		validation: { required: true },
	});
	salaryScaleLevelSchemas: Dropdown<{}>[] = [];
	orgStructureLevelSchemas: Dropdown<{}>[] = [];

	salaryScaleLevels: SalaryScaleLevel[] = [];
	salaryScaleUnits: SalaryRangeUnit[] = [];
	orgStructureList: OrgStructureDocs | null = null;

	constructor(
		private salaryScaleService: SalaryScaleService,
		private orgStructureService: OrgStructureService,
		private inputsGenerator: InputsGeneratorService,
	) {}

	ngOnInit(): void {
		combineLatest([
			this.salaryScaleService.getSalaryScaleLevels(),
			this.salaryScaleService.getSalaryScaleUnits(),
			this.orgStructureService.getAll({ limit: 1000 }),
		]).subscribe(([levels, units, orgStructureList]) => {
			this.salaryScaleLevels = levels;
			this.salaryScaleUnits = units;
			this.orgStructureList = orgStructureList;
			this.buildForm();
		});
	}
	// build and populate update form with data
	buildForm(): void {
		this.form.addControl('orgStructure', this.inputsGenerator.generateFormControl(this.orgStructure));
		this.form.addControl('jobTitle', this.inputsGenerator.generateFormControl(this.jobTitle));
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

	getLevelControlName(prefix: string, level: SalaryScaleLevel): string {
		return prefix + removeSpaces(level.name) + level.order;
	}

	onOrgStructureChange(event: any): void {
		console.log(event);
	}

	onSalaryScaleLevelChanged(index: number): void {
		console.log(index);
	}

	onSubmit(): void {}
}
