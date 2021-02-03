import { Component, OnInit } from '@angular/core';
import { SalaryScaleService } from '../../service/salary-scale.service';
import { treeParser } from '../../../../../../shared/utilities/tree-parser';
import { ScaleLevel, ScaleUnit } from 'src/app/shared/models/salary-scale';

@Component({
	selector: 'hyr-salary-scale-units',
	templateUrl: './salary-scale-units.component.html',
	styleUrls: ['./salary-scale-units.component.scss'],
})
export class SalaryScaleUnitsComponent implements OnInit {
	levels: ScaleLevel[] | undefined;
	units: ScaleUnit[] | undefined;
	constructor(private salaryService: SalaryScaleService) {}

	ngOnInit(): void {
		this.salaryService.getSalaryScaleLevels().subscribe((result: ScaleLevel[]) => {
			this.levels = result;
		});

		this.salaryService.getSalaryScaleUnits().subscribe(result => {
			this.units = treeParser(result);
		});
	}
}
