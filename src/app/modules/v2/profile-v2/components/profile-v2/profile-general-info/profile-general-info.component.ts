import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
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
import { viewFile } from '@shared/utilities/download-file';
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

@Component({
	selector: 'hyr-profile-general-info',
	templateUrl: './profile-general-info.component.html',
	styleUrls: ['./profile-general-info.component.scss'],
})
export class ProfileGeneralInfoComponent implements OnChanges {
	@Input() canEdit = false;
	@Input() canShowInternalDatabaseSection = false;
	@Input() profile?: Profile;
	@Input() applicantObject!: Applicant;
	@Output() profileUpdated = new EventEmitter();
	listCurrentWorkExperience: WorkExperience[] = [];
	currentWorkExperience?: WorkExperience;
	socialMedia: { key: string; icon: string; value: string }[] = [];
	getClickableLink = getClickableLink;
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

	// ::TODO: implement it with social media for profile
	// initSocialLinks(): void {
	// 	this.socials = Object.entries(this.schema)
	// 		.filter(value => value[1].type === 'social' && value[1].existed)
	// 		.map(value => {
	// 			return {
	// 				key: value[0],
	// 				...value[1],
	// 			};
	// 		});
	// }

	getFilledSocialMedia(): void {
		this.socialMedia = [];
		Object.values(PROFILE_SOCIAL_MEDIA).forEach(social => {
			if (this.profile?.[social.key]) {
				this.socialMedia.push({ ...social, value: this.profile?.[social.key] });
			}
		});
	}
}
