import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NominatedCandidate } from '@shared/models/nominated-candidate.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { downloadFile } from '@shared/utilities/download-file';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { UploadCvSubmitComponent } from 'src/app/modules/agency/shared-jobs-list/shared-job-item/upload-cv-submit/upload-cv-submit.component';
import { JobPostListService } from '../../../job-post-list.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { UpdateNominationFormModalComponent } from '../../../job-submit/job-post-nomination-form/nominated-candidate-item-wrapper/update-nomination-form-modal/update-nomination-form-modal.component';
import { apiPaths } from '@shared/api-paths';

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
	@Output() nominatedCandidateUpdated = new EventEmitter<any>();
	@Output() nominatedCandidateInvited = new EventEmitter<any>();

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
		this.formatNominationCandidate();
	}

	// to reload nominee data if is a candidate in the system
	formatNominationCandidate(): void {
		if (this.nominatedCandidate?.jobseeker) {
			this.nominatedCandidate = {
				...this.nominatedCandidate,
				first_name: this.nominatedCandidate?.jobseeker?.first_name,
				last_name: this.nominatedCandidate?.jobseeker?.last_name,
				email: this.nominatedCandidate?.jobseeker?.email,
				cv:
					this.nominatedCandidate?.jobseeker?.cvs?.[this.nominatedCandidate?.jobseeker?.cvs?.length - 1]
						?.file ||
					this.nominatedCandidate?.cv ||
					'',
			};
		}
	}

	prepareCandidateInformation(nominatedCandidateFormGroup: FormGroup, formInitialValue: any): any {
		const candidate = (formInitialValue.nominated_candidates as any[]).find(
			nominatedCandidate => nominatedCandidate.email === nominatedCandidateFormGroup.value.email,
		);
		if (candidate) {
			return {
				_id: candidate._id,
				first_name: candidate.first_name,
				last_name: candidate.last_name,
				email: candidate.email,
				phone_number: candidate.phone_number,
				cv: candidate?.cv,
				applied: candidate?.applied,
				invited: candidate?.invited,
				jobseeker: candidate?.jobseeker,
			};
		}
		return null;
	}

	downloadCandidateCV(): void {
		const fileKey = this.nominatedCandidate.cv;
		downloadFile(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileKey)));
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
					this.nominatedCandidateUpdated.emit();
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
							this.nominatedCandidateInvited.emit();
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
}
