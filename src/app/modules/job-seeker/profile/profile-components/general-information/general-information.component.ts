import { GeneralInformationModalComponent } from './general-information-modal/general-information-modal.component';
import { ProfileBaseComponent } from '../profile-base/profile-base.component';
import { Component, OnInit, OnChanges, Input, OnDestroy } from '@angular/core';
import { WorkExperience } from '@shared/models/profile.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FilesService } from '@shared/services/files.service';
import { SchemaGeneratorService } from '../../../complete-registration-form/services/schema-generator.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { DEFAULT_USER_LOGO_CLASS } from '@shared/constants/users';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { apiPaths } from '@shared/api-paths';
import { ActivatedRoute, Router } from '@angular/router';
import { viewFile } from '@shared/utilities/download-file';
import { USER_TYPES } from '@shared/constants/users';
import { getClickableLink } from '@shared/utilities/interview-utils';
import { DomSanitizer } from '@angular/platform-browser';
import { downloadFile } from '@shared/utilities/download-file';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { Subscription, interval } from 'rxjs';
import { LANGUAGE } from '@shared/constants/website-settings';
import { AiCvDownloadOptionsModalComponent } from './ai-cv-download-options-modal/ai-cv-download-options-modal.component';

@Component({
	selector: 'hyr-general-information',
	templateUrl: './general-information.component.html',
	styleUrls: ['./general-information.component.scss'],
})
export class GeneralInformationComponent extends ProfileBaseComponent implements OnInit, OnChanges, OnDestroy {
	getClickableLink = getClickableLink;
	isJobSeeker = false;
	constructor(
		private sanitizer: DomSanitizer,
		modalService: NgbModal,
		private filesService: FilesService,
		public schemaGeneratorService: SchemaGeneratorService,
		public currentUserService: CurrentUserService,
		public websiteSettingsService: WebsiteSettingsService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private router: Router,
		private route: ActivatedRoute,
	) {
		super(modalService, schemaGeneratorService, currentUserService, websiteSettingsService);
		this.isJobSeeker = this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER;
	}

	@Input() fullHeight = true;
	schema = {
		profile_picture: { existed: false, type: 'text' },
		profile_video: { existed: false, type: 'text' },
		first_name: { existed: false, type: 'text' },
		middle_name: { existed: false, type: 'text' },
		last_name: { existed: false, type: 'text' },
		job_by_title: { existed: false, type: 'text' },
		job_seeker_sequential_id: { existed: false, type: 'text' },
		current_city_of_residence: { existed: false, type: 'text' },
		current_country_of_residence: { existed: false, type: 'text' },
		email: { existed: false, type: 'text' },
		mobile_number: { existed: false, type: 'text' },
		summary: { existed: false, type: 'text' },
		cvs: { existed: false, type: 'text' },
		facebook_url: { existed: false, type: 'social', icon: 'facebook' },
		created_at: { existed: false, type: 'text' },
		last_login_date: { existed: false, type: 'text' },
		linkedin_url: { existed: false, type: 'social', icon: 'linkedin' },
		twitter_url: { existed: false, type: 'social', icon: 'twitter' },
		skype_id: { existed: false, type: 'social', icon: 'skype' },
		employee_id: { existed: false, type: 'text' },
		uae_pass_profile_id: { existed: false, type: 'text' },
	};
	currentWorkExperience: WorkExperience | undefined;
	listCurrentWorkExperience: WorkExperience[] | undefined;
	profileImage: any;
	DEFAULT_USER_LOGO_CLASS = DEFAULT_USER_LOGO_CLASS;
	socials: { key: string; type: string; icon?: string; existed: boolean }[] = [];
	USER_TYPES = USER_TYPES;
	aiPoweredCVGenerationloading = false;
	websiteSettings!: WebsiteSettings;
	CHECK_DOWNLOAD_STATUS = {
		NOT_REQUEST: 'not_requested',
		IN_PROGRESS: 'in_progress',
		SUCCESSFUL: 'successful',
	};
	intervalSubscription: Subscription | undefined;
	intervalSubscription1: Subscription | undefined;
	selectedLanguage = '';
	aIPoweredCVGenerationStatus = this.CHECK_DOWNLOAD_STATUS.SUCCESSFUL;
	AI_CV_CHECK_STATUS_PERIOD = 20000;

	ngOnChanges(): void {
		this.getCurrentWork();
		this.getProfileImage();
	}

	ngOnInit(): void {
		super.ngOnInit();
		this.initSocialLinks();
		this.websiteSettingsService.getWebsiteSettings().subscribe(settings => {
			this.websiteSettings = settings;
			if (this.isJobSeeker && settings?.ai_powered_cv_download) {
				this.checkDownloadStatus();
				this.intervalSubscription1 = interval(this.AI_CV_CHECK_STATUS_PERIOD).subscribe(() => {
					this.checkDownloadStatus();
				});
			}
		});
	}
	openModal(): void {
		super.openModal(GeneralInformationModalComponent, 'general_information');
	}
	getCurrentWork() {
		if (this.fields?.work_experiences) {
			this.listCurrentWorkExperience = [...this.fields.work_experiences];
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
	getProfileImage(): void {
		if (this.fields?.profile_picture) {
			// Used to fix profile picture not updating when finishing registration form steps and redirecting to profile.
			this.fields._id === this.currentUserService.getUserData().user._id
				? this.currentUserService.setProfilePicture(this.fields.profile_picture)
				: null;
			this.filesService.getFile(this.fields?.profile_picture).subscribe(res => {
				const objectURL = URL.createObjectURL(res);
				this.profileImage = this.sanitizer.bypassSecurityTrustUrl(objectURL);
			});
		} else {
			this.profileImage = null;
		}
	}
	getCv(): void {
		let fileKey = '';
		let file = '';

		if (this.fields && this.fields.cvs && this.fields.cvs.find(item => item.default)) {
			fileKey = this.fields.cvs.find(item => item.default)?.file;
		} else if (this.fields?.cvs?.[0]) {
			fileKey = this.fields.cvs[0]?.file;
		}

		file = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileKey));

		if (!fileKey) {
			this.toastService.show(this.translateService.instant('talent_acquisition.no_cv_found_for_this_candidate'), {
				classname: 'bg-danger text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
		} else {
			viewFile(file, fileKey, this.route, this.router);
		}
	}

	initSocialLinks(): void {
		this.socials = Object.entries(this.schema)
			.filter(value => value[1].type === 'social' && value[1].existed)
			.map(value => {
				return {
					key: value[0],
					...value[1],
				};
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
						if (this.intervalSubscription1) {
							this.intervalSubscription1.unsubscribe();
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
						if (this.intervalSubscription1) {
							this.intervalSubscription1.unsubscribe();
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
				if (this.intervalSubscription1) {
					this.intervalSubscription1.unsubscribe();
				}
			},
		);
	}

	ngOnDestroy() {
		if (this.intervalSubscription) {
			this.intervalSubscription.unsubscribe();
		}
		if (this.intervalSubscription1) {
			this.intervalSubscription1.unsubscribe();
		}
	}
}
