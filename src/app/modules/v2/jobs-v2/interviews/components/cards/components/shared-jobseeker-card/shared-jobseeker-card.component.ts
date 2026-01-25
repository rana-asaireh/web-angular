import { Component, Input } from '@angular/core';
import { Applicant, sharedApplicant } from '@shared/models/applicant';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { decodeHtmlEntities } from '@shared/utilities/string';

@Component({
	selector: 'hyr-shared-jobseeker-card',
	templateUrl: './shared-jobseeker-card.component.html',
	styleUrls: ['./shared-jobseeker-card.component.scss'],
})
export class SharedJobseekerCardComponent {
	@Input() sharedApplication!: sharedApplicant | Applicant;
	@Input() currentLanguage = '';
	@Input() numberOfSkillsToShow = 3;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() isSharedProfile = false;
	decodeHtmlEntities = decodeHtmlEntities;
	constructor() {}
}
