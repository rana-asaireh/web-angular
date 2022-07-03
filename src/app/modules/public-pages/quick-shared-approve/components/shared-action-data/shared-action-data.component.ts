import { Component, Input } from '@angular/core';
import { JobSeeker } from '@shared/models/applicant';
import { HiringOfferModel } from '@shared/models/hiring-offer.model';
import { JobPostGETModel } from '@shared/models/job-post.model';

@Component({
	selector: 'hyr-shared-action-data',
	templateUrl: './shared-action-data.component.html',
	styleUrls: ['./shared-action-data.component.scss'],
})
export class SharedActionDataComponent {
	PUBLIC_PAGE_ACTIONS = {
		PROFILE_ACTION: 'profile-action',
		OFFER_ACTION: 'offer-action',
	};
	@Input() jobseeker!: JobSeeker;
	@Input() jobPost!: JobPostGETModel;
	@Input() offer!: HiringOfferModel;
	@Input() actionType!: string;
}
