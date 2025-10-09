import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Approver } from '@shared/models/stages.model';
import { CHECKLIST_STATUS_CODE } from '@shared/constants/stages';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { APPROVAL_STATUS } from '@shared/constants/general';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { TranslateService } from '@ngx-translate/core';
import { Recruiter } from '@shared/models/job-post-item.model';
import { HiringManager } from '@shared/models/job-post.model';
import { SURVEY_USER_ROLES_OPTIONS } from '@shared/constants/roles';

@Component({
	selector: 'hyr-checklist-item-approvers-modal',
	templateUrl: './checklist-item-approvers-modal.component.html',
	styleUrls: ['./checklist-item-approvers-modal.component.scss'],
})
export class ChecklistItemApproversModalComponent implements OnInit {
	@Input() approvers: Approver[] = [];
	@Input() recruiters: Recruiter[] = [];
	@Input() hiringManagers: HiringManager[] = [];
	generatedApprovers: Approver[] = [];

	CHECKLIST_STATUS_CODE = CHECKLIST_STATUS_CODE;
	APPROVAL_STATUS = APPROVAL_STATUS;
	separator = ', ';
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.approvers',
		isSubmitButtonShown: false,
		closeLabel: 'others.cancel',
	};

	constructor(
		public activeModal: NgbActiveModal,
		private modalService: NgbModal,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.generateApprovers();
		this.separator = this.translateService.instant('others.comma_v4');
	}

	/**
	 * Generate the approvers list up to the one that has a reason
	 */
	generateApprovers(): void {
		const newApprovers = [];
		for (const approver of this.approvers) {
			newApprovers.push(approver);
			if (approver.reason) {
				break;
			}
		}
		this.generatedApprovers = [...newApprovers];
	}

	/**
	 * Open modal to display reason text
	 */
	openReasonModal({ reason }: { reason: string }): void {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.isSubmitButtonShown = false;
		modalReference.componentInstance.header = 'talent_acquisition.reason_v2';
		modalReference.componentInstance.body = reason;
	}

	/**
	 * Main dispatcher that selects which approver text method to use
	 */
	getApproverString(approver: any): string {
		if (!this.recruiters || !this.hiringManagers) {
			return '';
		}

		const waitingText = this.translateService.instant('talent_acquisition.waiting_approver_action');

		switch (approver.type) {
			case SURVEY_USER_ROLES_OPTIONS.HIRING_MANAGER:
				return this.getHiringManagerApproverText({ waitingText });

			case SURVEY_USER_ROLES_OPTIONS.RECRUITER:
				return this.getRecruiterApproverText({ waitingText });

			case SURVEY_USER_ROLES_OPTIONS.OFFICER:
				return this.getOfficerApproverText({ approver, waitingText });

			default:
				return this.getDefaultApproverText({ approver, waitingText });
		}
	}

	/**
	 * Handles Hiring Manager approver text generation
	 */
	private getHiringManagerApproverText({ waitingText }: { waitingText: string }): string {
		const fullNamePipe = new FullNamePipe();
		const hiringManagers = this.hiringManagers ?? [];

		if (!Array.isArray(hiringManagers) || !hiringManagers.length) {
			return `${waitingText}: ${this.translateService.instant(
				'settings.stages_builder.hiring_manager',
			)} (${this.translateService.instant('talent_acquisition.no_hiring_manager_assigned_for_this_job')})`;
		}

		const names: string[] = [];
		for (const hiringManager of hiringManagers) {
			if (hiringManager?.admins?.length) {
				for (const admin of hiringManager.admins) {
					if (admin) {
						names.push(fullNamePipe.transform(admin as any));
					}
				}
			}
		}

		return `${waitingText}: ${this.translateService.instant(
			'settings.stages_builder.hiring_manager',
		)} (${names.join(this.separator)})`;
	}

	/**
	 * Handles Recruiter approver text generation
	 */
	private getRecruiterApproverText({ waitingText }: { waitingText: string }): string {
		const fullNamePipe = new FullNamePipe();
		const recruiters = this.recruiters ?? [];

		if (!Array.isArray(recruiters) || !recruiters.length) {
			return `${waitingText}: ${this.translateService.instant('settings.stages_builder.recruiter')}`;
		}

		const names: string[] = recruiters
			.filter(recruiter => !!recruiter)
			.map(recruiter => fullNamePipe.transform(recruiter as any));

		return `${waitingText}: ${this.translateService.instant('settings.stages_builder.recruiter')} (${names.join(
			this.separator,
		)})`;
	}

	/**
	 * Handles Officer approver text generation
	 */
	private getOfficerApproverText({ approver, waitingText }: { approver: any; waitingText: string }): string {
		const fullNamePipe = new FullNamePipe();
		const officers = approver.officer_approvers ?? [];

		if (!Array.isArray(officers) || !officers.length) {
			return `${waitingText}: ${this.translateService.instant('settings.stages_builder.officer')}`;
		}

		const names: string[] = officers
			.filter(officer => !!officer)
			.map(officer => fullNamePipe.transform(officer as any));

		return `${waitingText}: ${this.translateService.instant('settings.stages_builder.officer')} (${names.join(
			this.separator,
		)})`;
	}

	/**
	 * Fallback handler for other roles
	 */
	private getDefaultApproverText({ approver, waitingText }: { approver: any; waitingText: string }): string {
		if (approver?.approvers?.length) {
			const roles = approver.approvers.map((role: string) =>
				this.translateService.instant('settings.stages_builder.' + role.toLowerCase()),
			);
			return `${waitingText}: ${roles.join(this.separator)}`;
		}

		return '';
	}

	/**
	 * Helper used in HTML to inject the role type dynamically
	 */
	getApproverStringWithRole({ approver, role }: { approver: any; role: string }): string {
		return this.getApproverString({ ...approver, type: role });
	}
}
