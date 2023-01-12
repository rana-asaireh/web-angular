import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NominatedCandidate } from '@shared/models/nominated-candidate.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { downloadFile } from '@shared/utilities/download-file';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { UploadCvSubmitComponent } from 'src/app/modules/agency/shared-jobs-list/shared-job-item/upload-cv-submit/upload-cv-submit.component';
import { JobPostListService } from '../../../job-post-list.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';

@Component({
	selector: 'hyr-nominated-candidate-item',
	templateUrl: './nominated-candidate-item.component.html',
	styleUrls: ['./nominated-candidate-item.component.scss'],
})
export class NominatedCandidateItemComponent implements OnInit {
	@Input() nominatedCandidate!: NominatedCandidate;
	@Input() formInitialValue: any;
	@Input() nominatedCandidateFormGroup: FormGroup | undefined;
	@Input() jobPostId = '';
	@Input() showActions = true;
	@Input() websiteSettings!: WebsiteSettings;
	@Output() nominatedCandidateUpdate: EventEmitter<any> = new EventEmitter<any>();

	constructor(
		private modalService: NgbModal,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private jobPostListService: JobPostListService,
	) {}

	ngOnInit(): void {
		if (this.formInitialValue && this.nominatedCandidateFormGroup) {
			const candidate = this.prepareCandidateInformation(this.nominatedCandidateFormGroup, this.formInitialValue);
			if (candidate) {
				this.nominatedCandidate = candidate;
			}
		}
	}

	prepareCandidateInformation(nominatedCandidateFormGroup: FormGroup, formInitialValue: any): any {
		const candidate = (formInitialValue.nominated_candidates as any[]).find(
			nominatedCandidate => nominatedCandidate.email === nominatedCandidateFormGroup.value.email,
		);
		if (candidate) {
			return {
				first_name: candidate.first_name,
				last_name: candidate.last_name,
				email: candidate.email,
				phone_number: candidate.phone_number,
				cv: candidate.cv,
			};
		}
		return null;
	}

	downloadCandidateCV(): void {
		const fileKey = this.nominatedCandidate.cv;
		const fileName = `${this.nominatedCandidate.first_name}_${
			this.nominatedCandidate.last_name
		}_${this.translateService.instant('man_power_plan.cv')}`;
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
		modalReference.componentInstance.emailDisabled = true;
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
							delay: TOAST_DEFAULT_DELAY,
						},
					);
					this.nominatedCandidateUpdate.emit();
				});
			},
			() => {},
		);
	}

	inviteNominatedCandidate(): void {
		const modal = this.modalService.open(ModalComponent);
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
									delay: TOAST_DEFAULT_DELAY,
								},
							);
						});
				},
				() => {},
			)
			.catch(() => {})
			.finally();
	}
}
