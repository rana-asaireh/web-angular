import { Component, Input } from '@angular/core';
import { LatestActivitiesItem } from '@shared/models/dashboard-data.model';
import { ApplicationDetailService } from 'src/app/modules/admin/talent-acquisition/application-page/application-detail.service';

@Component({
	selector: 'hyr-latest-activities',
	templateUrl: './latest-activities.component.html',
	styleUrls: ['./latest-activities.component.scss'],
})
export class LatestActivitiesComponent {
	@Input() item!: LatestActivitiesItem;
	@Input() currentLang!: string;
	showProcessLog = false;

	constructor(private applicationDetailService: ApplicationDetailService) {}

	getCurrentStageName(item: LatestActivitiesItem): string {
		return this.applicationDetailService.getCurrentStageName(
			this.item?.job_application.job_post.stages_clone,
			item.stage._id,
		);
	}
}
