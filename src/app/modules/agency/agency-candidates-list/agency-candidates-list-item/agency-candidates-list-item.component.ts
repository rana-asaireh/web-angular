import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent, MODAL_TYPES } from '@shared/components/modal/modal.component';
import { STATUS, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { AgencyCandidate } from '@shared/models/applicant';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { AgencyService } from '../../services/agency.service';
import { UploadCvSubmitComponent } from '../../shared-jobs-list/shared-job-item/upload-cv-submit/upload-cv-submit.component';

@Component({
	selector: 'hyr-agency-candidates-list-item',
	templateUrl: './agency-candidates-list-item.component.html',
	styleUrls: ['./agency-candidates-list-item.component.scss'],
})
export class AgencyCandidatesListItemComponent {
	@Input() user!: AgencyCandidate;
	@Output() refreshApplicants = new EventEmitter();
	@Input() isAgencyUser!: boolean;
	STATUS = STATUS;
	reason: DynamicInput = {
		key: 'reject_reason',
		label: 'talent_acquisition.reject_reason',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		validations: {
			exists: true,
			min: 10,
		},
	};
	constructor(
		public currentUserService: CurrentUserService,
		private modalService: NgbModal,
		public translateService: TranslateService,
		private agencyService: AgencyService,
		private toastService: ToastService,
	) {}

	deleteCandidate(): void {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = this.translateService.instant(
			'talent_acquisition.delete_candidate_header',
		);
		modalReference.componentInstance.body = this.translateService.instant(
			'talent_acquisition.delete_candidate_body',
		);
		modalReference.result.then(
			() => {
				this.agencyService.deleteAgencyCandidate(this.user._id).subscribe(() => {
					this.toastService.show(
						this.translateService.instant('talent_acquisition.candidate_deleted_successfully'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
					this.refreshApplicants.emit();
				});
			},
			() => {},
		);
	}

	convertCandidateToApplication(): void {
		const agencyModal = this.modalService.open(UploadCvSubmitComponent, { size: 'xl' });
		agencyModal.componentInstance.candidateId = this.user._id;
		agencyModal.componentInstance.jobPostId = this.user.job_post;
		agencyModal.componentInstance.formValue = {
			first_name: this.user.first_name,
			last_name: this.user.last_name,
			email: this.user.email,
			job_title: this.user.job_title,
			gender: this.user.gender?._id,
			nationality: this.user.nationality?._id,
			highest_education: this.user.highest_education?._id,
			years_of_experience: this.user.years_of_experience,
			gender_object: this.user.gender,
			nationality_object: this.user.nationality,
			highest_education_object: this.user.highest_education,
			mobile_number: this.user.mobile_number,
			profile_picture: this.user.profile_picture,
			cv: this.user.cv_link,
		};
		agencyModal.result.then(() => {
			this.refreshApplicants.emit();
		});
	}

	acceptCandidate(): void {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = this.translateService.instant(
			'talent_acquisition.accept_candidate_header',
		);
		modalReference.componentInstance.body = this.translateService.instant(
			'talent_acquisition.accept_candidate_body',
		);
		modalReference.componentInstance.confirmationType = 'submit';
		modalReference.result.then(
			() => {
				this.agencyService.agencyCandidateAction(this.user._id, true).subscribe(() => {
					this.toastService.show(
						this.translateService.instant('talent_acquisition.candidate_accepted_successfully'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
					this.refreshApplicants.emit();
				});
			},
			() => {},
		);
	}

	rejectCandidate(): void {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = this.translateService.instant(
			'talent_acquisition.reject_candidate_header',
		);
		modalReference.componentInstance.type = MODAL_TYPES.FORM;
		modalReference.componentInstance.inputs = [this.reason];
		modalReference.result.then(
			(data: { reject_reason: string }) => {
				this.agencyService.agencyCandidateAction(this.user._id, false, data.reject_reason).subscribe(() => {
					this.toastService.show(
						this.translateService.instant('talent_acquisition.candidate_rejected_successfully'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
					this.refreshApplicants.emit();
				});
			},
			() => {},
		);
	}
}
