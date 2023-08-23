import { Component, Input, OnInit } from '@angular/core';
import { DashboardService } from '../../service/dashboard.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-dashboard-export',
	templateUrl: './dashboard-export.component.html',
	styleUrls: ['./dashboard-export.component.scss'],
})
export class DashboardExportComponent implements OnInit {
	@Input() path!: string;
	@Input() params = {};
	@Input() dashboardFilterQueryString!: string;

	constructor(
		private dashboardService: DashboardService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit() {}
	exportToExcel(): void {
		this.dashboardService.exportToExcel(this.path, this.params, this.dashboardFilterQueryString).subscribe(
			() => {
				this.toastService.show(this.translateService.instant('dashboard.export_dashboard_to_excel'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
			() => {
				this.toastService.show(this.translateService.instant('dashboard.data_loading_failed_pls_try_again'), {
					classname: 'bg-dark text-danger',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}
}
