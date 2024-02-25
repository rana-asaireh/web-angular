import { Component, Input, ViewChild } from '@angular/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Applicant, JobSeeker } from '@shared/models/applicant';
import { Tag } from '@shared/models/tag.model';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';
import { TagsService } from '@v2/profile-v2/services/tags.service';
import { ADMIN_ROLES, FIXED_ROLES_KEYS } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-applicant-card-tags',
	templateUrl: './applicant-card-tags.component.html',
	styleUrls: ['./applicant-card-tags.component.scss'],
})
export class ApplicantCardTagsComponent {
	@Input() jobseeker!: JobSeeker;
	@Input() applicantData!: Applicant;
	@Input() hideTags = false;
	@ViewChild('addTagModal') addTagModal: any;
	isTagSubmitButtonDisabled = false;
	isSuperAdmin = false;
	isSiteEmployer = false;

	constructor(
		private modalService: NgbModal,
		private translateService: TranslateService,
		private talentAcquisitionService: TalentAcquisitionService,
		private tagsService: TagsService,
		private currentUserService: CurrentUserService,
	) {
		this.isSuperAdmin = this.currentUserService.isSuperAdmin();
		this.isSiteEmployer = this.currentUserService.isSiteEmployer();
	}

	showConfirmRemoveTagModal(index: number): void {
		const modal = this.modalService.open(ModalComponent);
		modal.componentInstance.body = this.translateService.instant(
			`talent_acquisition.are_you_sure_want_to_remove_this_tag`,
		);
		modal.componentInstance.header = this.translateService.instant(`man_power_plan.delete`);
		modal.result.then(() => {
			this.jobseeker?.tags.splice(index as number, 1);
			this.submitTags(this.jobseeker?.tags);
		});
	}

	showAddTagsModal(): void {
		this.modalService.open(this.addTagModal, { centered: true }).result.then(
			() => {},
			() => {},
		);
	}
	generateTags($event: { tags: (string | { label: string })[] }): void {
		this.isTagSubmitButtonDisabled = true;
		const tags = this.tagsService.generateTags($event);
		this.submitTags(tags);
	}

	submitTags(tags: Tag[]): void {
		this.talentAcquisitionService.submitTags(this.applicantData._id, tags).subscribe(
			data => {
				this.formatTags(data);
				this.isTagSubmitButtonDisabled = false;
				this.closeModal();
			},
			() => {
				this.isTagSubmitButtonDisabled = false;
			},
		);
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}

	formatTags(tagsToFormat: Tag[]): void {
		this.jobseeker.tags = tagsToFormat.map((tag: Tag) => {
			return {
				...tag,
				can_remove: tag.created_by_employer,
			};
		});
	}

	canAddTags(): boolean {
		return (
			this.isSuperAdmin ||
			this.isSiteEmployer ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_ADD_TAG) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.RECRUITER)
		);
	}
}
