import { Component, OnInit } from '@angular/core';
import { TOAST_DEFAULT_DELAY } from 'src/app/shared/constants';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { InternalBenchmarkService } from './service/internal-benchmark.service';

@Component({
	selector: 'hyr-internal-benchmarking',
	templateUrl: './internal-benchmarking.component.html',
	styleUrls: ['./internal-benchmarking.component.scss'],
})
export class InternalBenchmarkingComponent implements OnInit {
	loading = false;
	constructor(private internalBenchmarkService: InternalBenchmarkService, private toastService: ToastService) {}

	ngOnInit(): void {}

	export(): void {
		this.loading = true;
		this.internalBenchmarkService.downloadTemplate().subscribe(
			(response: any) => {
				this.loading = false;
				const csvContent = 'data:text/csv;charset=utf-8,' + response;
				const encodedUri = encodeURI(csvContent);
				// here we need to make download for file
				const link = document.createElement('a');
				link.setAttribute('href', encodedUri);
				link.download = 'template.csv';
				// start download
				link.click();
			},
			(error: any) => {
				this.loading = false;
				this.toastService.show(error?.message || '', {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}

	importExcelFile(): void {
		console.log('here');
	}

	fileUpdated(data: any): void {
		console.log(data);
	}
}
