import { WorkExperience } from '@shared/models/work-experience.model';
import { Component, Input, OnInit, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { JobSeeker } from '@shared/models/applicant';
import { FilesService } from '@shared/services/files.service';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { ProfileSkill } from '@shared/models/profile.model';
import { translateDropDownField } from '@shared/utilities/translate-dropdown-fields';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TranslateService } from '@ngx-translate/core';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { LANGUAGE } from '@shared/constants/website-settings';
import { getAlpha } from '@shared/utilities/url';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { CandidateSearchService } from 'src/app/modules/admin/talent-acquisition/candidate-search/services/candidate-search.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TagsService } from '@v2/profile-v2/services/tags.service';
import { Tag } from '@shared/models/tag.model';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { InternalDataHubFormFetcherService } from '@modules/v2/internal-database/services/internal-data-hub-form-fetcher.service';

@Component({
	selector: 'hyr-candidate-card',
	templateUrl: './candidate-card.component.html',
	styleUrls: ['./candidate-card.component.scss'],
})
export class CandidateCardComponent implements OnInit, OnChanges {
	@Input() profile!: JobSeeker;
	@Input() hideStatus = false;
	@Input() score: number | undefined;
	@Input() showScore = false;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() isConvertedMonthlySalaryShown = false;
	@Input() formGroup = new FormGroup({});
	@Input() allCandidatesIds: string[] = [];
	@Input() isPageSelected = false;
	@Output() removedFromFolder = new EventEmitter<any>();
	@Output() selectCandidateCheckboxUpdated = new EventEmitter();
	currency = '';
	applicantObject!: any;
	currentExperience: WorkExperience | undefined;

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
		'view_internal_data_hub_fields',
		'edit_internal_data_hub_fields',
		'move_to_internal_data_hub',
		'move_candidate_to_blacklist',
		'remove_candidate_from_blacklist',
	];
	profileImage: SafeUrl | undefined = undefined;
	profileImageError = false;
	jobseekerSkills: ProfileSkill[] = [];
	public internalDatabaseSectionCollapsed = true;
	currentLang!: string;
	defaultCurrency = '';
	canViewInternalDatabaseDetails = false;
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

	constructor(
		private filesService: FilesService,
		private sanitizer: DomSanitizer,
		private currentUserService: CurrentUserService,
		public translateService: TranslateService,
		private candidateSearchService: CandidateSearchService,
		private filtersV2Service: FiltersV2Service,
		private toastService: ToastService,
		private tagsService: TagsService,
		public internalDataHubFormFetcherService: InternalDataHubFormFetcherService,
	) {}

	ngOnInit(): void {
		this.assignValueToCheckbox();
		this.currentLang = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.currentExperience =
			this.profile?.work_experiences?.find((item: any) => item.default) ??
			this.profile?.work_experiences?.find((item: any) => item.currently_working);
		this.canViewInternalDatabaseDetails = this.currentUserService.hasPermission(
			ADMIN_ROLES.INTERNAL_DATABASE_VIEW_DETAILS,
		);
		const latestPosition = this.profile?.internal_database_fields?.additional_info?.latest_position;
		if (latestPosition) {
			this.currentExperience = { ...this.currentExperience, job: latestPosition } as WorkExperience;
		}
		this.getProfileImage();
		this.applicantObject = this.generateApplicantObject(this.profile);
		if (this.profile.folder) {
			this.actions.push('remove_from_folder');
		}
		if (this.profile.jobseekers_skills) {
			this.getJobseekerSkills(this.profile);
		}
		if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
			translateDropDownField(this.profile?.current_country_of_residence);
			translateDropDownField(this.profile?.current_city_of_residence);
		}
		if (this.websiteSettings && this.profile) {
			this.currency = this.profile?.preferred_currency?.abbreviation || this.websiteSettings?.default_currency;
			this.defaultCurrency = this.websiteSettings?.default_currency_obj.abbreviation;
		}
	}

	ngOnChanges(changes: SimpleChanges): void {
		// fill or clear checkboxes depending on page select checkbox
		if (changes?.isPageSelected) {
			this.assignSelectCandidateInputAnswer();
		}
	}

	assignSelectCandidateInputAnswer(): void {
		this.selectCandidate.answer = this.isPageSelected ? this.allCandidatesIds : [];
		this.selectCandidate = { ...this.selectCandidate };
	}

	generateApplicantObject(profile: JobSeeker): any {
		return {
			_id: profile?._id,
			jobseeker: profile,
		};
	}

	assignValueToCheckbox(): void {
		this.selectCandidate = {
			key: 'selectedCandidatesIds',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			answer: [],
			label: '',
			options: [{ option: this.profile._id, _id: this.profile._id, label: ' ' }],
			config: {
				hideTopLabel: true,
			},
		};
	}

	getProfileImage(): void {
		if (this.profile?.profile_picture) {
			this.filesService.getFile(this.profile?.profile_picture).subscribe(res => {
				const objectURL = URL.createObjectURL(res);
				this.profileImage = this.sanitizer.bypassSecurityTrustUrl(objectURL);
			});
		}
	}

	getJobseekerSkills(profile: JobSeeker): void {
		profile.skills.every(skill => {
			const skillObj = profile.jobseekers_skills?.find(
				jobseekerSkill => jobseekerSkill._id === (skill.skill as any),
			);
			if (skillObj) {
				this.jobseekerSkills.push({
					_id: skill._id,
					skill: skillObj,
					level: skill.level,
				} as any);
			}
			if (this.jobseekerSkills?.length === 3) {
				return false;
			}
			return true;
		});
	}

	viewProfile(): void {
		window.open(
			`${getAlpha()}/admin/talent-acquisition/candidate-search/profile/${this.applicantObject.jobseeker._id}`,
		);
	}

	loadCandidate(): void {
		this.candidateSearchService.get({ email: this.profile.email }).subscribe(data => {
			this.profile = this.filtersV2Service.formatElasticHits(data.hits)?.docs?.[0];
			this.applicantObject = this.generateApplicantObject(this.profile);
		});
	}

	addTags({ event }: { event: { tags: (string | { label: string })[] } }): void {
		const tags = this.tagsService.generateTags(event);
		this.submitTags({ tags, candidateId: this.profile._id });
	}

	submitTags({ tags, candidateId }: { tags: Tag[]; candidateId: string }): void {
		this.candidateSearchService.submitTags(candidateId, tags).subscribe(() => {
			this.toastService.show('candidate_search.tags_success', {
				classname: 'bg-success text-light',
			});
			this.loadCandidate();
		});
	}

	movedToInternalDatabase(): void {
		this.filtersV2Service.latestActiveFilter = '';
		this.loadCandidate();
	}
}
