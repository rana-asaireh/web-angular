import { Component, Input, OnInit } from '@angular/core';
import { LatestActivitiesItem } from '@shared/models/dashboard-data.model';
import { ApplicationDetailService } from 'src/app/modules/admin/talent-acquisition/application-page/application-detail.service';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';

@Component({
	selector: 'hyr-latest-activities',
	templateUrl: './latest-activities.component.html',
	styleUrls: ['./latest-activities.component.scss'],
})
export class LatestActivitiesComponent implements OnInit {
	@Input() item!: LatestActivitiesItem;
	@Input() currentLang!: string;
	showProcessLog = false;
	fullNameCandidate = '';
	titleJobPost = '';

	constructor(private applicationDetailService: ApplicationDetailService, private fullNamePipe: FullNamePipe) {}
	ngOnInit(): void {
		this.fullNameCandidate = this.fullNamePipe.transform(this.item?.job_application?.jobseeker);
		this.titleJobPost =
			this.item?.job_application?.job_post?.translations?.[this.currentLang]?.title ||
			this.item?.job_application?.job_post?.basic_details?.title;
	}

	getCurrentStageName(item: LatestActivitiesItem): string {
		return this.applicationDetailService.getCurrentStageName(
			this.item?.job_application.job_post.stages_clone,
			item.stage._id,
		);
	}
}
