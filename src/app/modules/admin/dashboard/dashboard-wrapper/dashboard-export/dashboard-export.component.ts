import { Component, Input, OnInit } from '@angular/core';
import { DashboardService } from '../../service/dashboard.service';

@Component({
	selector: 'hyr-dashboard-export',
	templateUrl: './dashboard-export.component.html',
	styleUrls: ['./dashboard-export.component.scss'],
})
export class DashboardExportComponent implements OnInit {
	@Input() path!: string;
	@Input() name!: string;
	@Input() dashboardFilterQueryString!: string;

	constructor(private dashboardService: DashboardService) {}

	ngOnInit() {}
	exportToExcel(): void {
		console.log('path', this.path);
		console.log('name', this.name);
		console.log('dashboardFilterQueryString', this.dashboardFilterQueryString);
		this.dashboardService
			.exportToExcel(this.path, this.name, this.dashboardFilterQueryString)

			.subscribe((data: any) => {
				console.log(data);
			});
	}
}
