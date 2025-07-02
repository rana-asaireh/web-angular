import { Component, Input, OnInit } from '@angular/core';
import { LatestActivitiesItem } from '@shared/models/dashboard-data.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { TranslateService } from '@ngx-translate/core';
import { Stage } from '@shared/models/stages.model';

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

	constructor(private fullNamePipe: FullNamePipe, private translationService: TranslateService) {}
	ngOnInit(): void {
		this.fullNameCandidate = this.fullNamePipe.transform(this.item?.job_application?.jobseeker);
		this.titleJobPost =
			this.item?.job_application?.job_post?.translations?.[this.currentLang]?.title ||
			this.item?.job_application?.job_post?.basic_details?.title;
	}

	getCurrentStageName(): string {
		const stage = this.item.stage;
		return stage?.translations?.[this.currentLang]?.name || stage?.name;
	}

	getStageByName({ stageName }: { stageName: string }): Stage | undefined {
		return this.item?.job_application.job_post.stages_clone?.find(({ name }) => name === stageName);
	}

	getTranslatedComment({ comment }: { comment: string }): string {
		const stage = this.getStageByName({ stageName: comment });
		return (
			stage?.translations?.[this.currentLang].name ||
			this.translationService.instant(comment, {
				stageName: this.getCurrentStageName(),
				job_title: this.titleJobPost,
				candidate_name: this.fullNameCandidate,
			})
		);
	}
}
