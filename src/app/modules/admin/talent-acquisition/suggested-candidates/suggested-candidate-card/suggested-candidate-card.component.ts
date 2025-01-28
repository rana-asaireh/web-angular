import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { JobSeeker } from '@shared/models/applicant';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-suggested-candidate-card',
	templateUrl: './suggested-candidate-card.component.html',
	styleUrls: ['./suggested-candidate-card.component.scss'],
})
export class SuggestedCandidateCardComponent implements OnInit, OnChanges {
	@Input() profile!: JobSeeker;
	@Input() hideStatus = false;
	@Input() score: number | undefined;
	@Input() showScore = false;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() currentLang!: string;
	@Input() formGroup = new FormGroup({});
	@Input() allCandidatesIds: string[] = [];
	@Input() isAllPagesSelected = false;
	@Input() isPageSelected = false;
	@Output() selectCandidateCheckboxUpdated = new EventEmitter();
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
	numberOfprofileSkills?: number;
	selectCandidate: DynamicInput = {
		key: 'selectedCandidatesIds',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		answer: [],
		label: '',
		options: [],
		config: {
			hideTopLabel: true,
		},
	};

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
		this.getNumberOfSkills();
	}

	getNumberOfSkills(): void {
		this.numberOfprofileSkills = this.profile?.skills?.length;
	}

	ngOnChanges(changes: SimpleChanges): void {
		// fill or clear checkboxes depending on page select checkbox
		if (changes?.isAllPagesSelected || changes?.allCandidatesIds || changes?.isPageSelected) {
			this.assignSelectCandidateInputAnswer();
		}
	}

	assignSelectCandidateInputAnswer(): void {
		this.selectCandidate.answer = this.isAllPagesSelected || this.isPageSelected ? this.allCandidatesIds : [];
		this.selectCandidate.options = [{ option: this.profile._id, _id: this.profile._id, label: ' ' }];
		this.selectCandidate = { ...this.selectCandidate };
	}
}
