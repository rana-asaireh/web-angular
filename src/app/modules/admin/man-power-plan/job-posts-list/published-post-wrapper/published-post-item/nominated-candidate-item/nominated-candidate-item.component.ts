import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NominatedCandidate } from '@shared/models/nominated-candidate.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { NominatedCandidateItemActionsComponent } from './nominated-candidate-item-actions/nominated-candidate-item-actions.component';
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
	@Input() isLast!: boolean;
	@Output() nominatedCandidateUpdated = new EventEmitter<any>();
	@Output() nominatedCandidateInvited = new EventEmitter<any>();

	constructor(private modalService: NgbModal) {}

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

	openModal(): void {
		const modal = this.modalService.open(NominatedCandidateItemActionsComponent, { size: 'sm' });
		modal.componentInstance.nominatedCandidate = this.nominatedCandidate;
		modal.componentInstance.jobPostId = this.jobPostId;
		modal.componentInstance.websiteSettings = this.websiteSettings;
		modal.componentInstance.nominatedCandidateUpdated.subscribe(() => {
			this.nominatedCandidateUpdated.emit();
		});
		modal.componentInstance.nominatedCandidateInvited.subscribe(() => {
			this.nominatedCandidateInvited.emit();
		});
	}
}
