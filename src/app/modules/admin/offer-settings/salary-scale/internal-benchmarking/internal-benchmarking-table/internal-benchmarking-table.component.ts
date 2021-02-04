import { Component, OnInit } from '@angular/core';
import { SalaryScaleService } from '../../service/salary-scale.service';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { TOAST_DEFAULT_DELAY } from '../../../../../../shared/constants';

@Component({
	selector: 'hyr-internal-benchmarking-table',
	templateUrl: './internal-benchmarking-table.component.html',
	styleUrls: ['./internal-benchmarking-table.component.scss'],
})
export class InternalBenchmarkingTableComponent implements OnInit {
	salaryScaleLevels: any[] = [];

	tableRows = [
		['test 1', 'test 2', 'test 1', 'test 2', 'test 1'],
		['test 1', 'test 2', 'test 1', 'test 2', 'test 1'],
		['test 1', 'test 2', 'test 1', 'test 2', 'test 1'],
		['test 1', 'test 2', 'test 1', 'test 2', 'test 1'],
	];

	constructor(private salaryScaleService: SalaryScaleService, private toastService: ToastService) {}

	ngOnInit(): void {
		this.salaryScaleService.getSalaryScaleLevels().subscribe(
			(data: any) => {
				this.salaryScaleLevels = data;
				this.salaryScaleLevels.sort((level1: any, level2: any) => {
					if (level1 < level2) {
						return -1;
					} else if (level1 > level2) {
						return 1;
					} else {
						return 0;
					}
				});
			},
			() => {
				this.toastService.show('Failed to load data', {
					classname: 'bg-dark text-danger',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}
}
