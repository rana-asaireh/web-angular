import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { APPLICANT_ACTIONS_KEYS } from '@shared/constants/roles';
import { Applicant } from '@shared/models/applicant';
import { Profile } from '@shared/models/profile.model';
import { FilesService } from '@shared/services/files.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { downloadFile } from '@shared/utilities/download-file';
import { ProfileVideoModalComponent } from '@v2/applicant-v2/applicant-actions/components/action-modals/profile-video-modal/profile-video-modal.component';
import { CandidateSearchService } from 'src/app/modules/admin/talent-acquisition/candidate-search/services/candidate-search.service';
import { SkillsModalComponent } from 'src/app/modules/job-seeker/profile/profile-components/skills/skills-modal/skills-modal.component';
import { TagsService } from 'src/app/modules/job-seeker/profile/profile-components/tags/services/tags.service';
import { GeneralInfoModalComponent } from './general-info-modal/general-info-modal.component';

@Component({
	selector: 'hyr-profile-general-info',
	templateUrl: './profile-general-info.component.html',
	styleUrls: ['./profile-general-info.component.scss'],
})
export class ProfileGeneralInfoComponent implements OnChanges {
	listCurrentWorkExperience: any[] = [];
	currentWorkExperience: any;
	@Input() canEdit = false;
	@Output() profileUpdated = new EventEmitter();
	constructor(
		private filesService: FilesService,
		private sanitizer: DomSanitizer,
		private modalService: NgbModal,
		private toastService: ToastService,
		private translateService: TranslateService,
		private candidateSearchService: CandidateSearchService,
		private tagsService: TagsService,
	) {}
	@Input() profile?: Profile;
	@Input() applicantObject!: Applicant;
	profileImage: SafeUrl | undefined = undefined;
	profileImageError = false;
	actions = [
		APPLICANT_ACTIONS_KEYS.ADD_TAG,
		APPLICANT_ACTIONS_KEYS.RATE_APPLICANT,
		APPLICANT_ACTIONS_KEYS.SHOW_APPLICANT_HISTORY,
		APPLICANT_ACTIONS_KEYS.ADD_TO_FOLDER,
		APPLICANT_ACTIONS_KEYS.MOVE_TO_INTERNAL_DATABASE,
		APPLICANT_ACTIONS_KEYS.APPLY_APPLICANT,
	];
	ngOnChanges(): void {
		this.getProfileImage();
		this.getCurrentWork();
	}

	getProfileImage(): void {
		if (this.profile?.profile_picture) {
			this.filesService.getFile(this.profile?.profile_picture).subscribe(res => {
				const objectURL = URL.createObjectURL(res);
				this.profileImage = this.sanitizer.bypassSecurityTrustUrl(objectURL);
			});
		}
	}

	getCurrentWork() {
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

	openSkillModal(): void {
		const skillModal = this.modalService.open(SkillsModalComponent);
		skillModal.componentInstance.sectionData = { value: this.profile?.skills };
		skillModal.result.then(() => this.profileUpdated.emit());
	}
	openProfileVideoModal(video: string): void {
		const profileVideoModal = this.modalService.open(ProfileVideoModalComponent, { size: 'lg' });
		profileVideoModal.componentInstance.video = video;
	}
	getCv(): void {
		let fileKey = '';
		if (this.profile && this.profile.cvs && this.profile.cvs.find(item => item.default)) {
			fileKey = this.profile.cvs.find(item => item.default).file;
			downloadFile(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileKey)), fileKey);
		} else if (this.profile?.cvs?.[0]) {
			fileKey = this.profile.cvs[0]?.file;
			downloadFile(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileKey)), fileKey);
		}
		if (!fileKey) {
			this.toastService.show(this.translateService.instant('talent_acquisition.no_cv_found_for_this_candidate'), {
				classname: 'bg-danger text-light',
			});
		}
	}

	addTags(event: any): void {
		const tags = this.tagsService.concatenateTags(event, this.profile);
		if (this.profile) {
			this.profile.tags = [...tags];
			this.submitTags(tags, this.profile._id);
		}
	}

	submitTags(tags: any, id: string): void {
		this.candidateSearchService.submitTags(id, tags).subscribe(() => {
			this.toastService.show('candidate_search.tags_success', {
				classname: 'bg-success text-light',
			});
			this.closeModal();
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
}
