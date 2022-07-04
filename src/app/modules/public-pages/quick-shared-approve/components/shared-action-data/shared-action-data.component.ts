import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { JobSeeker } from '@shared/models/applicant';
import { HiringOfferModel } from '@shared/models/hiring-offer.model';
import { JobPostGETModel } from '@shared/models/job-post.model';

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
	};
	pageTitle = '';

	constructor(private translateService: TranslateService) {}

	ngOnInit(): void {
		this.setPageTitle();
	}

	setPageTitle(): void {
		switch (this.actionType) {
			case this.pageActions.OFFER_ACTION:
				this.pageTitle = this.translateService.instant('talent_acquisition.offer_approval');
				break;
			case this.pageActions.PROFILE_ACTION:
				this.pageTitle = this.translateService.instant('talent_acquisition.profile_approval');
				break;
		}
	}
}
