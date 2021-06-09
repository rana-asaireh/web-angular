import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { NominatedCandidate } from '@shared/models/nominated-candidate.model';
import { FilesService } from '@shared/services/files.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { downloadFile } from '@shared/utilities/download-file';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { UploadCvSubmitComponent } from 'src/app/modules/agency/shared-jobs-list/shared-job-item/upload-cv-submit/upload-cv-submit.component';
import { JobPostListService } from '../../../job-post-list.service';

@Component({
	selector: 'hyr-nominated-candidate-item',
	templateUrl: './nominated-candidate-item.component.html',
	styleUrls: ['./nominated-candidate-item.component.scss'],
})
export class NominatedCandidateItemComponent implements OnInit {
	@Input() nominatedCandidate!: NominatedCandidate;
	@Input() jobPostId = '';
	@Input() showActions = true;
	@Output() nominatedCandidateUpdate: EventEmitter<any> = new EventEmitter<any>();

	constructor(
		private filesService: FilesService,
		private modalService: NgbModal,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private jobPostListService: JobPostListService,
	) {}

	ngOnInit(): void {}

	downloadCandidateCV(): void {
		const fileKey = this.nominatedCandidate.cvs[0].file;
		const fileName = `${this.nominatedCandidate.first_name}_${this.nominatedCandidate.last_name}_cv`;
		this.filesService.getFile(fileKey).subscribe(data => {
			downloadFile(fileName + '.' + fileKey.split('.')[1], data);
		});
	}

	openApplyToJobModal(): void {
		const modalReference = this.modalService.open(UploadCvSubmitComponent, { centered: true, size: 'xl' });
		modalReference.componentInstance.formValue = {
			first_name: this.nominatedCandidate.first_name,
			last_name: this.nominatedCandidate.last_name,
			mobile_number: this.nominatedCandidate.phone_number,
			email: this.nominatedCandidate.email,
			cv: this.nominatedCandidate.cvs[0].file,
		};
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
