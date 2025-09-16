import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Applicant, InterviewSlotGET } from '@shared/models/applicant';
import { InterviewGETModel } from '@shared/models/interview.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { AcceptRejectInterviewModalComponent } from '@v2/applicant-v2/applicant-actions/components/action-modals/accept-reject-interview-modal/accept-reject-interview-modal.component';

@Component({
	selector: 'hyr-interview-action-behalf-of-candidate',
	templateUrl: './interview-action-behalf-of-candidate.component.html',
	styleUrls: ['./interview-action-behalf-of-candidate.component.scss'],
})
export class InterviewActionBehalfOfCandidateComponent implements OnInit {
	@Input() editableMode = false;
	@Input() interviewSlot = false;
	@Input() interview!: InterviewGETModel | InterviewSlotGET;
	@Input() application!: Applicant;
	@Output() refreshApplicant: EventEmitter<any> = new EventEmitter();
	@Output() interviewActionState = new EventEmitter<boolean>();
	websiteSettings!: WebsiteSettings;

	constructor(
		private currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		private modalService: NgbModal,
		private translateService: TranslateService,
	) {}
	ngOnInit(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}

	canRecruiterAcceptInterview(): boolean {
		// this option is available to the super admin or recruiter if and only if the technical settings (can_recruiter_accept_interview) is enabled
		return (
			this.websiteSettings?.can_recruiter_accept_interview &&
			(this.currentUserService.isSuperAdmin() ||
				this.currentUserService.isRecruiter() ||
				this.currentUserService.isSiteEmployer())
		);
	}
	doActionOnInterview(): void {
		this.interviewActionState.emit(false);
		const modalReference = this.modalService.open(AcceptRejectInterviewModalComponent, {
			size: 'lg',
		});
		modalReference.componentInstance.modalHeader = this.translateService.instant(
			'job_seeker.accept_reject_interview_title',
		);
		modalReference.componentInstance.interviewSlot = this.interviewSlot;
		modalReference.componentInstance.jobApplication = this.application;
		modalReference.result.then(
			(data: boolean) => {
				if (data) {
					this.refreshApplicant.emit();
				}
				this.interviewActionState.emit(true);
			},
			() => {
				this.interviewActionState.emit(true);
			},
		);
	}
}
