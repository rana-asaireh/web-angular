import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { SalaryScaleService } from '@modules/admin/offer-settings/salary-scale/service/salary-scale.service';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { SalaryRangeService } from '@modules/admin/offer-settings/salary-scale/salary-range/salary-range.service';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-salary-scale-levels-dropdowns',
	templateUrl: './salary-scale-levels-dropdowns.component.html',
	styleUrls: ['./salary-scale-levels-dropdowns.component.scss'],
})
export class SalaryScaleLevelsDropdownsComponent implements OnInit {
	@Output() salaryScaleLevelChanged = new EventEmitter();
	salaryScaleLevels: SalaryScaleLevel[] = [];
	salaryScaleLevelsSchemas: DynamicInput[] = [];
	formGroup = new FormGroup({});
	salaryScaleUnitsControlName = 'salary_scale_units';

	constructor(private salaryScaleService: SalaryScaleService, public salaryRangeService: SalaryRangeService) {}

	ngOnInit(): void {
		this.loadSalaryScaleLevels();
	}

	salaryScaleDropdownChanged({
		last,
		targetIndex,
		event,
	}: {
		last: boolean;
		targetIndex: number;
		event: { event: { id: string } };
	}) {
		const selectedSalaryScaleUnits = this.salaryRangeService.getSelectedUnitsFromFormValue({
			salaryScaleUnitsformGroupValue: this.formGroup.value.salary_scale_units,
			salaryScaleLevels: this.salaryScaleLevels,
		});
		this.salaryScaleLevelChanged.emit({ selectedSalaryScaleUnits });
		if (!last) {
			this.salaryRangeService.onLevelChanged({
				event,
				targetIndex,
				salaryScaleLevelsSchemas: this.salaryScaleLevelsSchemas,
				salaryScaleLevels: this.salaryScaleLevels,
			});
		}
	}

	loadSalaryScaleLevels() {
		this.salaryScaleService.getSalaryScaleLevels().subscribe(result => {
			this.salaryScaleLevels = result;
			this.generateSalaryScaleLevels();
		});
	}

	get salaryScaleLevelsFormGroup(): FormGroup {
		return this.formGroup.get(this.salaryScaleUnitsControlName) as FormGroup;
	}

	generateSalaryScaleLevels(): void {
		this.salaryScaleLevelsSchemas = this.salaryRangeService.generateSalaryScaleLevels({
			salaryScaleLevels: this.salaryScaleLevels,
			selectedUnits: [],
			formGroup: this.formGroup,
			controlName: this.salaryScaleUnitsControlName,
		});
	}
}
