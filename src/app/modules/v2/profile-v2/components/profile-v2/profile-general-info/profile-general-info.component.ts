import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output } from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { APPLICANT_ACTIONS_KEYS } from '@shared/constants/roles';
import { Applicant } from '@shared/models/applicant';
import { Profile } from '@shared/models/profile.model';
import { FilesService } from '@shared/services/files.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { ProfileVideoModalComponent } from '@v2/applicant-v2/applicant-actions/components/action-modals/profile-video-modal/profile-video-modal.component';
import { CandidateSearchService } from 'src/app/modules/admin/talent-acquisition/candidate-search/services/candidate-search.service';
import { TagsService } from '@v2/profile-v2/services/tags.service';
import { GeneralInfoModalComponent } from './general-info-modal/general-info-modal.component';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { USER_TYPES } from '@shared/constants/users';
import { PROFILE_SOCIAL_MEDIA } from '@shared/constants/general';
import { getClickableLink } from '@shared/utilities/url';
import { Tag } from '@shared/models/tag.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { Subscription } from 'rxjs';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';
import { InternalDataHubFormFetcherService } from '@modules/v2/internal-data-hub/services/internal-data-hub-form-fetcher.service';
import { ProfileService } from '@modules/v2/profile-v2/services/profile.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-profile-general-info',
	templateUrl: './profile-general-info.component.html',
	styleUrls: ['./profile-general-info.component.scss'],
})
export class ProfileGeneralInfoComponent implements OnChanges, OnDestroy {
	@Input() canEdit = false;
	@Input() canShowInternalDatabaseSection = false;
	@Input() profile?: Profile;
	@Input() applicantObject!: Applicant;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() isJobSeeker = false;
	@Input() allFieldsArray!: DynamicInput[];
	@Output() profileUpdated = new EventEmitter();
	currentJobTitle = '';
	socialMedia: { key: string; icon: string; value: string }[] = [];
	getClickableLink = getClickableLink;
	profileImage: SafeUrl | undefined = undefined;
	profileImageError = false;
	actions = [
		APPLICANT_ACTIONS_KEYS.ADD_TAG,
		APPLICANT_ACTIONS_KEYS.RATE_APPLICANT,
		APPLICANT_ACTIONS_KEYS.SHOW_APPLICANT_HISTORY,
		APPLICANT_ACTIONS_KEYS.ADD_TO_FOLDER,
		APPLICANT_ACTIONS_KEYS.MOVE_TO_INTERNAL_DATABASE,
		APPLICANT_ACTIONS_KEYS.MOVE_TO_INTERNAL_DATA_HUB,
		APPLICANT_ACTIONS_KEYS.APPLY_APPLICANT,
		APPLICANT_ACTIONS_KEYS.MOVE_CANDIDATE_TO_BLACKLIST,
		APPLICANT_ACTIONS_KEYS.REMOVE_CANDIDATE_FROM_BLACKLIST,
	];
	USER_TYPES = USER_TYPES;

	intervalSubscription: Subscription | undefined;
	selectedLanguage = '';

	constructor(
		private filesService: FilesService,
		private sanitizer: DomSanitizer,
		private modalService: NgbModal,
		private toastService: ToastService,
		private candidateSearchService: CandidateSearchService,
		private tagsService: TagsService,
		public currentUserService: CurrentUserService,
		private usersService: UsersService,
		public internalDataHubFormFetcherService: InternalDataHubFormFetcherService,
		public profileService: ProfileService,
	) {}

	ngOnChanges(): void {
		this.getProfileImage();
		if (this.profile?.work_experiences) {
			this.currentJobTitle = this.usersService.getLatestWorkExperience(this.profile.work_experiences)?.job;
		}
		// ::TODO: implement it with social media for profiles
		// this.initSocialLinks()
		this.getFilledSocialMedia();
	}

	getProfileImage(): void {
		this.profileImage = '';
		if (this.profile?.profile_picture) {
			// Used to fix profile picture not updating when finishing registration form steps and redirecting to profile.
			this.profile._id === this.currentUserService.getUserData().user._id
				? this.currentUserService.setProfilePicture(this.profile.profile_picture)
				: null;

			this.filesService.getFile(this.profile?.profile_picture).subscribe(res => {
				const objectURL = URL.createObjectURL(res);
				this.profileImage = this.sanitizer.bypassSecurityTrustUrl(objectURL);
			});
		}
	}

	openProfileVideoModal(video: string): void {
		const profileVideoModal = this.modalService.open(ProfileVideoModalComponent, { size: 'lg' });
		profileVideoModal.componentInstance.video = video;
	}

	addTags(event: any): void {
		const tags = this.tagsService.generateTags(event);
		if (this.profile) {
			this.profile.tags = tags as Tag[];
			this.submitTags(tags, this.profile._id);
		}
	}

	submitTags(tags: any, id: string): void {
		this.candidateSearchService.submitTags(id, tags).subscribe(() => {
			this.toastService.show('candidate_search.tags_success', {
				classname: 'bg-success text-light',
			});
			this.closeModal();
			this.profileUpdated.emit();
		});
	}
	closeModal(): void {
		this.modalService.dismissAll();
	}
	openGeneralModal(): void {
		const generalModal = this.modalService.open(GeneralInfoModalComponent, { size: 'lg' });
		generalModal.componentInstance.profile = this.profile;
		generalModal.componentInstance.allFieldsArray = this.allFieldsArray;
		generalModal.result.then(() => this.profileUpdated.emit());
	}

	getFilledSocialMedia(): void {
		this.socialMedia = [];
		Object.values(PROFILE_SOCIAL_MEDIA).forEach(social => {
			if (this.profile?.[social.key]) {
				this.socialMedia.push({ ...social, value: this.profile?.[social.key] });
			}
		});
	}

	ngOnDestroy() {
		if (this.intervalSubscription) {
			this.intervalSubscription.unsubscribe();
		}
	}
}
