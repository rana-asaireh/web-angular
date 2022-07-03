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
	@Input() jobSeeker!: JobSeeker;
	@Input() jobPost!: JobPostGETModel;
	@Input() offer!: HiringOfferModel;
	@Input() actionType!: string;
	@Input() pageActions!: {
		PROFILE_ACTION: string;
		OFFER_ACTION: string;
	};
}
