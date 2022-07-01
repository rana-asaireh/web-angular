import { Component, Input } from '@angular/core';
import { HiringOfferModel } from '@shared/models/hiring-offer.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { Profile } from '@shared/models/profile.model';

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
	@Input() jobseeker!: Profile;
	@Input() jobpost!: JobPostGETModel;
	@Input() offer!: HiringOfferModel;
	@Input() actionType!: string;
}
