import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NOMINATED_CANDIDATE_ACTIONS } from '@shared/constants/jobs';
import { SheetModalActionsList } from '@shared/models/actions-sheet-modal';
import { NominatedCandidate } from '@shared/models/nominated-candidate.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { UploadCvSubmitComponent } from 'src/app/modules/agency/shared-jobs-list/shared-job-item/upload-cv-submit/upload-cv-submit.component';
import { JobPostListService } from '../../../../job-post-list.service';
import { UpdateNominationFormModalComponent } from '../../../../job-submit/job-post-nomination-form/nominated-candidate-item-wrapper/update-nomination-form-modal/update-nomination-form-modal.component';
import { buttonType } from '@shared/models/button.model';
import { CandidateData } from '@shared/models/agency.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { FilesService } from '@shared/services/files.service';

@Component({
	selector: 'hyr-nominated-candidate-actions',
	templateUrl: './nominated-candidate-item-actions.component.html',
	styleUrls: ['./nominated-candidate-item-actions.component.scss'],
})
export class NominatedCandidateItemActionsComponent implements OnInit {
	@Input() nominatedCandidate!: NominatedCandidate;
	@Input() jobPostId = '';
	@Input() showDeleteButton = false;
	@Input() showInviteAndApplyButtons = true;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() showOn = 'lg';
	@Input() disabled = false;
	@Output() nominatedCandidateUpdated = new EventEmitter<any>();
	@Output() nominatedCandidateInvited = new EventEmitter<any>();
	@Output() nominatedCandidateRemoved = new EventEmitter<any>();
	token = '';

	actions!: SheetModalActionsList;
	// TODO: handel Update action
	nominatedCandidateActions = {
		[NOMINATED_CANDIDATE_ACTIONS.Apply]: () => this.openApplyToJobModal(),
		[NOMINATED_CANDIDATE_ACTIONS.INVITE]: () => this.inviteNominatedCandidate(),
		[NOMINATED_CANDIDATE_ACTIONS.VIEW_CV]: () => this.downloadCandidateCV(),
		[NOMINATED_CANDIDATE_ACTIONS.UPDATE]: () => this.updateNominationModal(),
		[NOMINATED_CANDIDATE_ACTIONS.REMOVE]: () => this.nominatedCandidateRemoved.emit(),
	};

	constructor(
		private modalService: NgbModal,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private jobPostListService: JobPostListService,
		private currentUserService: CurrentUserService,
		private filesService: FilesService,
	) {}

	ngOnInit(): void {
		this.token = this.currentUserService?.getUserData()?.token;
		this.actions = [
			...(!this.nominatedCandidate.applied
				? [
						...(this.showInviteAndApplyButtons
							? [
									{
										key: NOMINATED_CANDIDATE_ACTIONS.INVITE,
										label: 'man_power_plan.invite',
										icon: 'ri-user-add-line',
									},
									{
										key: NOMINATED_CANDIDATE_ACTIONS.Apply,
										label: 'man_power_plan.apply',
										icon: 'ri-file-list-line',
									},
							  ]
							: []),
						{
							key: NOMINATED_CANDIDATE_ACTIONS.UPDATE,
							label: 'man_power_plan.update',
							icon: 'ri-pencil-fill',
						},
				  ]
				: []),

			{ key: NOMINATED_CANDIDATE_ACTIONS.VIEW_CV, label: 'man_power_plan.view_cv', icon: 'ri-eye-fill' },
			...(this.showDeleteButton
				? [
						{
							key: NOMINATED_CANDIDATE_ACTIONS.REMOVE,
							label: 'man_power_plan.delete',
							icon: 'ri-delete-bin-line',
							buttonType: 'btn-outline-danger' as buttonType,
						},
				  ]
				: []),
		];
	}
	downloadCandidateCV(): void {
		const fileKey = this.nominatedCandidate.cv;
		if (!fileKey) {
			this.toastService.show(this.translateService.instant('talent_acquisition.no_cv_found_for_this_candidate'), {
				classname: 'bg-danger text-light',
			});
			return;
		}
		this.filesService.downloadFile({ fileKey, params: { file_name: fileKey } });
	}

	openApplyToJobModal(): void {
		const modalReference = this.modalService.open(UploadCvSubmitComponent, { centered: true, size: 'xl' });
		modalReference.componentInstance.formValue = {
			first_name: this.nominatedCandidate.first_name,
			last_name: this.nominatedCandidate.last_name,
			mobile_number: this.nominatedCandidate.phone_number,
			email: this.nominatedCandidate.email,
			cv: this.nominatedCandidate.cv,
		};
		modalReference.componentInstance.emailDisabled = true;
		modalReference.componentInstance.isAgency = false;
		modalReference.componentInstance.closeModalOnSubmit = false;
		modalReference.componentInstance.websiteSettings = this.websiteSettings;
		modalReference.componentInstance.formSubmitted.subscribe(({ formData }: { formData: CandidateData }) => {
			const candidateCvData = {
				jobseeker: formData,
				job_post: this.jobPostId,
			};
			this.talentAcquisitionService.uploadCandidateCV(candidateCvData).subscribe(
				() => {
					this.toastService.show(
						this.translateService.instant('talent_acquisition.new_job_seeker_has_been_created'),
						{
							classname: 'bg-success text-light',
						},
					);
					this.nominatedCandidateUpdated.emit();
					this.modalService.dismissAll();
				},
				() => {
					modalReference.componentInstance.isLoading = false;
				},
			);
		});
	}

	inviteNominatedCandidate(): void {
		const modal = this.modalService.open(ModalComponent);
		modal.componentInstance.confirmationType = 'submit';
		modal.componentInstance.header = this.translateService.instant('man_power_plan.invite');
		modal.componentInstance.body = this.translateService.instant('man_power_plan.invite_nominee_confirmation');
		modal.componentInstance.confirmationType = 'submit';
		modal.result
			.then(
				() => {
					// invite
					this.jobPostListService
						.inviteNominatedCandidate(this.jobPostId, this.nominatedCandidate.email)
						.subscribe(() => {
							this.toastService.show(
								this.translateService.instant(
									'man_power_plan.nominated_candidate_invited_successfully',
								),
								{
									classname: 'bg-success text-light',
								},
							);
							this.nominatedCandidateUpdated.emit();
						});
				},
				() => {},
			)
			.catch(() => {})
			.finally();
	}

	updateNominationModal(): void {
		const modalReference = this.modalService.open(UpdateNominationFormModalComponent, {
			ariaLabelledBy: 'update-nominee-modal-title',
			centered: true,
			size: 'xl',
		});
		modalReference.componentInstance.nominatedCandidate = this.nominatedCandidate;
		modalReference.result
			.then(formValues => {
				const param = { ...formValues, applied: this.nominatedCandidate.applied || false };
				this.talentAcquisitionService
					.updateJobNominee(this.jobPostId, this.nominatedCandidate._id, param)
					.subscribe(_ => {
						this.toastService.show('man_power_plan.nominee_updated', {
							classname: 'bg-success text-light',
						});
						this.nominatedCandidateUpdated.emit();
					});
			})
			.catch(() => {});
	}

	performAction(action: { key: string }): void {
		this.nominatedCandidateActions[action.key]();
	}
}
