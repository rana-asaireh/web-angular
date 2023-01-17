import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NOMINATED_CANDIDATE_ACTIONS } from '@shared/constants/jobs';
import { SheetModalActionsList } from '@shared/models/actions-sheet-modal';
import { NominatedCandidate } from '@shared/models/nominated-candidate.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { downloadFile } from '@shared/utilities/download-file';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { UploadCvSubmitComponent } from 'src/app/modules/agency/shared-jobs-list/shared-job-item/upload-cv-submit/upload-cv-submit.component';
import { JobPostListService } from '../../../../job-post-list.service';

@Component({
	selector: 'hyr-nominated-candidate-actions',
	templateUrl: './nominated-candidate-item-actions.component.html',
	styleUrls: ['./nominated-candidate-item-actions.component.scss'],
})
export class NominatedCandidateItemActionsComponent implements OnInit {
	@Input() nominatedCandidate!: NominatedCandidate;
	@Input() jobPostId = '';
	@Input() websiteSettings!: WebsiteSettings;
	@Output() nominatedCandidateUpdate: EventEmitter<any> = new EventEmitter<any>();
	actions!: SheetModalActionsList;
	// TODO: handel Update action
	nominatedCandidateActions = {
		[NOMINATED_CANDIDATE_ACTIONS.Apply]: () => this.openApplyToJobModal(),
		[NOMINATED_CANDIDATE_ACTIONS.INVITE]: () => this.inviteNominatedCandidate(),
		[NOMINATED_CANDIDATE_ACTIONS.VIEW_CV]: () => this.downloadCandidateCV(),
	};

	constructor(
		private modalService: NgbModal,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private jobPostListService: JobPostListService,
	) {}

	ngOnInit(): void {
		this.actions = [
			{
				key: NOMINATED_CANDIDATE_ACTIONS.INVITE,
				label: 'man_power_plan.invite',
				icon: 'ri-user-add-line',
				isAllowed: !this.nominatedCandidate.applied,
			},
			{
				key: NOMINATED_CANDIDATE_ACTIONS.Apply,
				label: 'man_power_plan.apply',
				icon: 'ri-file-list-line',
				isAllowed: !this.nominatedCandidate.applied,
			},
			{
				key: NOMINATED_CANDIDATE_ACTIONS.UPDATE,
				label: 'others.update',
				icon: 'ri-pencil-line',
				isAllowed: !this.nominatedCandidate.applied,
			},

			{
				key: NOMINATED_CANDIDATE_ACTIONS.VIEW_CV,
				label: 'man_power_plan.view_cv',
				icon: 'ri-eye-fill',
				isAllowed: true,
			},
		];
	}

	downloadCandidateCV(): void {
		const fileKey = this.nominatedCandidate.cv;
		const fileName = `${this.nominatedCandidate.first_name}_${
			this.nominatedCandidate.last_name
		}_${this.translateService.instant('man_power_plan.cv')}`;

		if (!fileKey) {
			this.toastService.show(this.translateService.instant('talent_acquisition.no_cv_found_for_this_candidate'), {
				classname: 'bg-danger text-light',
			});
			return;
		}
		const fileExtension = fileKey.split('.');
		downloadFile(
			apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileKey)),
			fileName + '.' + fileExtension[fileExtension.length - 1],
		);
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
		modalReference.componentInstance.isAgency = false;
		modalReference.componentInstance.websiteSettings = this.websiteSettings;
		modalReference.result.then(
			formData => {
				const candidateCvData = {
					jobseeker: formData,
					job_post: this.jobPostId,
				};
				this.talentAcquisitionService.uploadCandidateCV(candidateCvData).subscribe(() => {
					this.toastService.show(
						this.translateService.instant('talent_acquisition.new_job_seeker_has_been_created'),
						{
							classname: 'bg-success text-light',
						},
					);
					this.nominatedCandidateUpdate.emit();
				});
			},
			() => {},
		);
	}

	inviteNominatedCandidate(): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant('man_power_plan.invite_nominee_confirmation');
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
						});
				},
				() => {},
			)
			.catch(() => {})
			.finally();
	}

	performAction(action: { key: string }): void {
		this.nominatedCandidateActions[action.key]();
	}
}
