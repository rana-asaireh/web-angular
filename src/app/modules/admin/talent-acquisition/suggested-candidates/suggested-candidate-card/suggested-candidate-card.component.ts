import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { JobSeeker } from '@shared/models/applicant';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-suggested-candidate-card',
	templateUrl: './suggested-candidate-card.component.html',
	styleUrls: ['./suggested-candidate-card.component.scss'],
})
export class SuggestedCandidateCardComponent implements OnInit {
	@Input() profile!: JobSeeker;
	@Input() hideStatus = false;
	@Input() score: number | undefined;
	@Input() showScore = false;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() currentLang!: string;
	@Output() tagsAdded = new EventEmitter<any>();
	@Output() removedFromFolder = new EventEmitter<any>();
	@Output() movedToInternalDatabase = new EventEmitter<any>();
	@Output() applicationUpdated = new EventEmitter<any>();
	applicant?: any;
	numberOfSkillsToShow = 3;
	actions = [
		'rate_applicant',
		'add_to_folder',
		'show_profile',
		'show_applicant_cv',
		'add_tag',
		'profile_video',
		'show_applicant_history',
		'apply_applicant',
		'view_internal_database_fields',
		'edit_internal_database_fields',
		'move_to_internal_database',
		'move_candidate_to_blacklist',
		'remove_candidate_from_blacklist',
	];
	defaultCurrency?: string;
	generateApplicantObject(
		profile: JobSeeker,
	): {
		_id: string;
		jobseeker: JobSeeker;
	} {
		return {
			_id: profile?._id,
			jobseeker: profile,
		};
	}

	ngOnInit(): void {
		this.applicant = this.generateApplicantObject(this.profile);
		this.defaultCurrency = this.profile?.preferred_currency?.abbreviation || this.websiteSettings?.default_currency;
	}
}
