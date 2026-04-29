import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { TranslateService } from '@ngx-translate/core';
import { DashboardV2Service } from '@v2/dashboard-v2/dashboard-v2.service';
import { buttonSize } from '@shared/models/button.model';

@Component({
	selector: 'hyr-dashboard-export',
	templateUrl: './dashboard-export.component.html',
	styleUrls: ['./dashboard-export.component.scss'],
})
export class DashboardExportComponent {
	@Input() path!: string;
	@Input() params = {};
	@Input() toastMessage = 'dashboard.export_dashboard_to_excel';
	@Input() dashboardFilterQueryString!: { [key: string]: string | number };
	@Input() size: buttonSize = 'btn-lg';
	@Input() label = 'talent_acquisition.export_to_excel';
	@Input() isBlock = false;
	@Output() exportButtonClicked: EventEmitter<void> = new EventEmitter();

	constructor(
		private dashboardService: DashboardV2Service,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	exportToExcel(): void {
		if (this.path) {
			this.dashboardService
				.exportToExcel({
					path: this.path,
					params: { ...this.params, ...this.dashboardFilterQueryString },
				})
				.subscribe(
					() => {
						this.toastService.show(this.translateService.instant(this.toastMessage), {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
					},
					() => {
						this.toastService.show(
							this.translateService.instant('dashboard.data_loading_failed_pls_try_again'),
							{
								classname: 'bg-danger text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
					},
				);
		} else {
			this.exportButtonClicked.emit();
		}
	}
}
