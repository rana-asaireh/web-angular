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
import { SharedWithAgency } from '@shared/models/applicant';

@Component({
	selector: 'hyr-checklist-item-approvers-modal',
	templateUrl: './checklist-item-approvers-modal.component.html',
	styleUrls: ['./checklist-item-approvers-modal.component.scss'],
})
export class ChecklistItemApproversModalComponent implements OnInit {
	@Input() approvers: Approver[] = [];
	@Input() recruiters: Recruiter[] = [];
	@Input() hiringManagers: HiringManager[] = [];
	@Input() agency?: SharedWithAgency;
	generatedApprovers: Approver[] = [];

	CHECKLIST_STATUS_CODE = CHECKLIST_STATUS_CODE;
	APPROVAL_STATUS = APPROVAL_STATUS;
	separator = '';

	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.approvers',
		isSubmitButtonShown: false,
		closeLabel: 'others.cancel',
	};

	constructor(
		public activeModal: NgbActiveModal,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private fullName: FullNamePipe,
	) {}

	ngOnInit(): void {
		this.generateApprovers();
		this.separator = this.translateService.instant('others.comma_v4');
	}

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

	openReasonModal({ reason }: { reason: string }): void {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.isSubmitButtonShown = false;
		modalReference.componentInstance.header = 'talent_acquisition.reason_v2';
		modalReference.componentInstance.body = reason;
	}

	/**
	 * Returns header line: "Waiting approver action: Hiring Manager"
	 */
	getApproverHeader(approver: any): string {
		const roles = approver.type || (approver.approvers?.length ? approver.approvers : '');
		const approvers = roles
			.map((role: string) => this.translateService.instant('settings.stages_builder.' + role.toLowerCase()))
			.join(this.translateService.instant('others.comma_v4'));
		return `${approvers}`;
	}

	/**
	 * Returns names line: "Fatima Hiring, Abdelrahman Hiring, Samer Hmg"
	 */
	getApproverNames(approver: any): string {
		const roles = [approver?.type, ...(approver?.approvers || [])].filter(Boolean);

		return roles
			?.map(role => this.processApproverRole(role, approver))
			?.filter(role => !!role)
			.join(this.translateService.instant('others.comma_v4'));
	}
	private processApproverRole(role: string, approver: any): string {
		switch (role) {
			case SURVEY_USER_ROLES_OPTIONS.HIRING_MANAGER:
				const hiringManagerNames = this.getHiringManagerNames();
				if (!hiringManagerNames.length) {
					return `(${this.translateService.instant(
						'talent_acquisition.no_hiring_manager_assigned_for_this_job',
					)})`;
				}
				return hiringManagerNames.join(this.separator);

			case SURVEY_USER_ROLES_OPTIONS.RECRUITER:
				return this.getRecruiterNames().join(this.separator);

			case SURVEY_USER_ROLES_OPTIONS.OFFICER:
				return this.getOfficerNames(approver).join(this.separator);
			case SURVEY_USER_ROLES_OPTIONS.AGENCY:
				return this.agency?.name || '';

			default:
				return '';
		}
	}

	private getHiringManagerNames(): string[] {
		const names: string[] = [];
		for (const hiringManager of this.hiringManagers ?? []) {
			if (hiringManager?.admins?.length) {
				for (const admin of hiringManager.admins) {
					names.push(this.fullName.transform(admin as any));
				}
			}
		}
		return names;
	}

	private getRecruiterNames(): string[] {
		return (this.recruiters ?? []).map(recruiter => this.fullName.transform(recruiter as any));
	}

	private getOfficerNames(approver: any): string[] {
		return (approver.officer_approvers ?? []).map((officer: any) => this.fullName.transform(officer));
	}
}
