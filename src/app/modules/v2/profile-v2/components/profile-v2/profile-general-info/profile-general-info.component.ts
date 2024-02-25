import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output } from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { APPLICANT_ACTIONS_KEYS } from '@shared/constants/roles';
import { Applicant } from '@shared/models/applicant';
import { Profile } from '@shared/models/profile.model';
import { WorkExperience } from '@shared/models/work-experience.model';
import { FilesService } from '@shared/services/files.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { downloadFile, viewFile } from '@shared/utilities/download-file';
import { ProfileVideoModalComponent } from '@v2/applicant-v2/applicant-actions/components/action-modals/profile-video-modal/profile-video-modal.component';
import { CandidateSearchService } from 'src/app/modules/admin/talent-acquisition/candidate-search/services/candidate-search.service';
import { TagsService } from '@v2/profile-v2/services/tags.service';
import { GeneralInfoModalComponent } from './general-info-modal/general-info-modal.component';
import { ActivatedRoute, Router } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { USER_TYPES } from '@shared/constants/users';
import { PROFILE_SOCIAL_MEDIA } from '@shared/constants/general';
import { getClickableLink } from '@shared/utilities/url';
import { Tag } from '@shared/models/tag.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { Subscription, interval } from 'rxjs';
import { AiCvDownloadOptionsModalComponent } from 'src/app/modules/job-seeker/profile/profile-components/general-information/ai-cv-download-options-modal/ai-cv-download-options-modal.component';
import { LANGUAGE } from '@shared/constants/website-settings';

@Component({
	selector: 'hyr-profile-general-info',
	templateUrl: './profile-general-info.component.html',
	styleUrls: ['./profile-general-info.component.scss'],
})
export class ProfileGeneralInfoComponent implements OnInit, OnChanges, OnDestroy {
	@Input() canEdit = false;
	@Input() canShowInternalDatabaseSection = false;
	@Input() profile?: Profile;
	@Input() applicantObject!: Applicant;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() isJobSeeker = false;
	@Output() profileUpdated = new EventEmitter();
	listCurrentWorkExperience: WorkExperience[] = [];
	currentWorkExperience?: WorkExperience;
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
		APPLICANT_ACTIONS_KEYS.APPLY_APPLICANT,
		APPLICANT_ACTIONS_KEYS.MOVE_CANDIDATE_TO_BLACKLIST,
		APPLICANT_ACTIONS_KEYS.REMOVE_CANDIDATE_FROM_BLACKLIST,
	];
	socials: { key: string; type: string; icon?: string; existed: boolean }[] = [];
	USER_TYPES = USER_TYPES;
	aiPoweredCVGenerationloading = false;
	CHECK_DOWNLOAD_STATUS = {
		NOT_REQUEST: 'not_requested',
		IN_PROGRESS: 'in_progress',
		SUCCESSFUL: 'successful',
	};
	intervalSubscription: Subscription | undefined;
	selectedLanguage = '';
	aIPoweredCVGenerationStatus = this.CHECK_DOWNLOAD_STATUS.SUCCESSFUL;
	AI_CV_CHECK_STATUS_PERIOD = 20000;

	constructor(
		private filesService: FilesService,
		private sanitizer: DomSanitizer,
		private modalService: NgbModal,
		private toastService: ToastService,
		private translateService: TranslateService,
		private candidateSearchService: CandidateSearchService,
		private tagsService: TagsService,
		private router: Router,
		private route: ActivatedRoute,
		public currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		if (this.isJobSeeker && this.websiteSettings?.ai_powered_cv_download) {
			this.checkDownloadStatus();
			this.intervalSubscription = interval(this.AI_CV_CHECK_STATUS_PERIOD).subscribe(() => {
				this.checkDownloadStatus();
			});
		}
	}

	ngOnChanges(): void {
		this.getProfileImage();
		this.getCurrentWork();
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

	getCurrentWork(): void {
		if (this.profile?.work_experiences) {
			this.listCurrentWorkExperience = [...this.profile.work_experiences];
			this.listCurrentWorkExperience?.sort((itemA: any, itemB: any) => {
				const firstItem: any = new Date(itemA.start_date);
				const secondItem: any = new Date(itemB.start_date);
				return secondItem - firstItem;
			});
			this.currentWorkExperience = this.listCurrentWorkExperience?.find((item: any) => item.default);
			if (this.currentWorkExperience === undefined) {
				this.currentWorkExperience = this.listCurrentWorkExperience?.find(
					(item: any) => item.currently_working,
				);
				if (this.currentWorkExperience === undefined) {
					this.currentWorkExperience = this.listCurrentWorkExperience?.[0];
				}
			}
		}
	}

	openProfileVideoModal(video: string): void {
		const profileVideoModal = this.modalService.open(ProfileVideoModalComponent, { size: 'lg' });
		profileVideoModal.componentInstance.video = video;
	}
	getCv(): void {
		let fileKey = '';
		let file = '';
		if (this.profile && this.profile.cvs && this.profile.cvs.find(item => item.default)) {
			fileKey = this.profile.cvs.find(item => item.default)?.file;
		} else if (this.profile?.cvs?.[0]) {
			fileKey = this.profile.cvs[0]?.file;
		}
		file = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileKey));
		if (!fileKey) {
			this.toastService.show(this.translateService.instant('talent_acquisition.no_cv_found_for_this_candidate'), {
				classname: 'bg-danger text-light',
			});
		} else {
			viewFile(file, fileKey, this.route, this.router);
		}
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

	downloadCVPopup(): void {
		if (this.CHECK_DOWNLOAD_STATUS.SUCCESSFUL !== this.aIPoweredCVGenerationStatus) {
			this.aiPoweredCVGenerationloading = true;
			this.downloadCV(LANGUAGE.EN);
		} else {
			const ref = this.modalService.open(AiCvDownloadOptionsModalComponent, {
				size: 'md',
				ariaLabelledBy: 'modal-basic-title',
				centered: true,
			});
			ref.result
				.then((language: string) => {
					this.aiPoweredCVGenerationloading = true;
					this.downloadCV(language);
					this.selectedLanguage = language;
				})
				.catch(() => {});
		}
	}

	downloadCV(language: string): void {
		this.filesService.downloadFile(this.currentUserService.getUserData().user._id, { lang: language }).subscribe(
			(fileData: { file_key: string }) => {
				if (fileData.file_key) {
					this.aiPoweredCVGenerationloading = false;
					this.aIPoweredCVGenerationStatus = this.CHECK_DOWNLOAD_STATUS.SUCCESSFUL;
					downloadFile(apiPaths.files.getFile.replace('{file_key}', fileData.file_key), fileData.file_key);
				} else {
					this.intervalSubscription = interval(this.AI_CV_CHECK_STATUS_PERIOD).subscribe(() => {
						this.checkDownloadStatus();
					});
				}
			},
			() => {},
		);
	}

	checkDownloadStatus() {
		this.filesService.checkDownloadAiCVStatus(this.currentUserService.getUserData().user._id).subscribe(
			(obj: { status: string }) => {
				switch (obj.status) {
					case this.CHECK_DOWNLOAD_STATUS.SUCCESSFUL:
						this.aiPoweredCVGenerationloading = false;
						this.aIPoweredCVGenerationStatus = this.CHECK_DOWNLOAD_STATUS.SUCCESSFUL;
						if (this.intervalSubscription) {
							this.intervalSubscription.unsubscribe();
						}
						break;
					case this.CHECK_DOWNLOAD_STATUS.IN_PROGRESS:
						this.aIPoweredCVGenerationStatus = this.CHECK_DOWNLOAD_STATUS.IN_PROGRESS;
						this.aiPoweredCVGenerationloading = true;
						break;
					case this.CHECK_DOWNLOAD_STATUS.NOT_REQUEST:
						this.aiPoweredCVGenerationloading = false;
						this.aIPoweredCVGenerationStatus = this.CHECK_DOWNLOAD_STATUS.NOT_REQUEST;
						if (this.intervalSubscription) {
							this.intervalSubscription.unsubscribe();
						}
						break;
				}
			},
			() => {
				this.aiPoweredCVGenerationloading = false;
				this.aIPoweredCVGenerationStatus = this.CHECK_DOWNLOAD_STATUS.NOT_REQUEST;
				if (this.intervalSubscription) {
					this.intervalSubscription.unsubscribe();
				}
			},
		);
	}

	ngOnDestroy() {
		if (this.intervalSubscription) {
			this.intervalSubscription.unsubscribe();
		}
	}
}
