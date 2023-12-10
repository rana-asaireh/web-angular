import { Component, Input } from '@angular/core';
import { ApplicationDetailService } from 'src/app/modules/admin/talent-acquisition/application-page/application-detail.service';

@Component({
	selector: 'hyr-latest-activities',
	templateUrl: './latest-activities.component.html',
	styleUrls: ['./latest-activities.component.scss'],
})
export class LatestActivitiesComponent {
	@Input() item!: any;
	@Input() currentLang!: any;
	showProcessLog = false;

	constructor(private applicationDetailService: ApplicationDetailService) {}

	getCurrentStageName(item: any): string {
		return this.applicationDetailService.getCurrentStageName(
			this.item?.job_application.job_post.stages_clone,
			item.stage._id,
		);
	}
}
