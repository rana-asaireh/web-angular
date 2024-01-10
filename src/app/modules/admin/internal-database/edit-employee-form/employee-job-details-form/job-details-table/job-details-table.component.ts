import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { JobDetailsItem } from '@shared/models/internal-database.model';

@Component({
	selector: 'hyr-job-details-table',
	templateUrl: './job-details-table.component.html',
	styleUrls: ['./job-details-table.component.scss'],
})
export class JobDetailsTableComponent {
	@Input() jobDetailsItems: JobDetailsItem[] = [];
	@Input() isEditMode = false;
	@Output() edit = new EventEmitter<any>();
	@Output() delete = new EventEmitter<any>();

	constructor(private translateService: TranslateService) {}

	getProjectDetails({ item }: { item: JobDetailsItem }): string {
		const data: string[] = [];
		if (item.project_code) {
			data.push(`${this.translateService.instant('internal_database.code')} : ${item.project_code}`);
		}
		if (item.project_location) {
			data.push(
				`${this.translateService.instant('internal_database.project_location')} : ${item.project_location}`,
			);
		}
		if (item.project_name) {
			data.push(`${this.translateService.instant('internal_database.project_name')} : ${item.project_name}`);
		}
		if (item.position) {
			data.push(`${this.translateService.instant('internal_database.position')} : ${item.position}`);
		}
		if (item.duty) {
			data.push(`${this.translateService.instant('internal_database.duty')} : ${item.duty}`);
		}
		if (item.function) {
			data.push(`${this.translateService.instant('internal_database.function')} : ${item.function}`);
		}

		return data.join(`${this.translateService.instant('others.comma')} `);
	}
}
