import { WorkExperience } from '@shared/models/work-experience.model';
import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { JobSeeker } from '@shared/models/applicant';
import { FilesService } from '@shared/services/files.service';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { ProfileSkill } from '@shared/models/profile.model';
import { translateDropDownField } from '@shared/utilities/translate-dropdown-fields';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { DEFAULT_USER_LOGO_CLASS } from '@shared/constants/users';
import { LANGUAGE } from '@shared/constants/website-settings';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { getAlpha } from '@shared/utilities/url';

@Component({
	selector: 'hyr-candidate-card',
	templateUrl: './candidate-card.component.html',
	styleUrls: ['./candidate-card.component.scss'],
})
export class CandidateCardComponent implements OnInit {
	@Input() profile!: JobSeeker;
	@Input() hideStatus = false;
	@Input() score: number | undefined;
	@Input() showScore = false;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() isCandidateSearch = false;
	@Output() tagsAdded = new EventEmitter<any>();
	@Output() removedFromFolder = new EventEmitter<any>();
	@Output() movedToInternalDatabase = new EventEmitter<any>();
	@Output() searchSubmitted = new EventEmitter<any>();
	currency = '';
	applicantObject!: any;
	currentExperience: WorkExperience | undefined;
	DEFAULT_USER_LOGO_CLASS = DEFAULT_USER_LOGO_CLASS;
	selectApplicant = new Checkbox({
		key: 'selectApplicant',
		label: '',
		value: false,
		config: {
			hideTopLabel: true,
		},
	});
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
	profileImage: SafeUrl | undefined = undefined;
	profileImageError = false;
	jobseekerSkills: ProfileSkill[] = [];
	canShowInternalDatabaseFields = false;
	public internalDatabaseSectionCollapsed = true;
	currentLang!: string;

	constructor(
		private filesService: FilesService,
		private sanitizer: DomSanitizer,
		private currentUserService: CurrentUserService,
		public translateService: TranslateService,
		private router: Router,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.currentLang = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.currentExperience =
			this.profile?.work_experiences?.find((item: any) => item.default) ??
			this.profile?.work_experiences?.find((item: any) => item.currently_working);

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
	}

	generateApplicantObject(profile: JobSeeker): any {
		return {
			_id: profile?._id,
			jobseeker: profile,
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

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: WebsiteSettings) => {
			this.canShowInternalDatabaseFields =
				this.router.url.includes('candidate-search') && !!settings.internal_database;
			this.currency = this.profile?.preferred_currency?.abbreviation || settings?.default_currency;
		});
	}
}
