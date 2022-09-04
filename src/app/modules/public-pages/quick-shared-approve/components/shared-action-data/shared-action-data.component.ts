import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { JobSeeker } from '@shared/models/applicant';
import { HiringOfferModel } from '@shared/models/hiring-offer.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-shared-action-data',
	templateUrl: './shared-action-data.component.html',
	styleUrls: ['./shared-action-data.component.scss'],
})
export class SharedActionDataComponent implements OnInit {
	@Input() jobSeeker!: JobSeeker;
	@Input() jobPost!: JobPostGETModel;
	@Input() offer!: HiringOfferModel;
	@Input() actionType!: string;
	@Input() pageActions!: {
		PROFILE_ACTION: string;
		OFFER_ACTION: string;
		JOB_REQUISITION_ACTION: string;
	};
	pageTitle = '';
	actionModalInit!: any;

	constructor(private translateService: TranslateService, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.translateService.getTranslation(this.currentUserService.getCurrentLanguage()).subscribe(() => {
			this.setPageDetails();
		});
	}

	setPageDetails(): void {
		this.actionModalInit = {
			[this.pageActions.PROFILE_ACTION]: {
				title: this.translateService.instant('talent_acquisition.profile_approval'),
			},
			[this.pageActions.OFFER_ACTION]: {
				title: this.translateService.instant('talent_acquisition.offer_approval'),
			},
		};
	}
}
