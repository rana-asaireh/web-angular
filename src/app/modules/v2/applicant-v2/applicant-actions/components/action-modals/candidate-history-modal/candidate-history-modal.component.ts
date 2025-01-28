import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Applicant, JobSeeker } from '@shared/models/applicant';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { ApplicantHistory } from '@shared/models/applicant-history';

@Component({
	selector: 'hyr-candidate-history-modal',
	templateUrl: './candidate-history-modal.component.html',
	styleUrls: ['./candidate-history-modal.component.scss'],
})
export class CandidateHistoryModalComponent implements OnInit {
	constructor(private talentAcquisitionService: TalentAcquisitionService) {}
	@Output() closeModal = new EventEmitter<any>();
	@Input() jobSeekerData!: JobSeeker;
	@Input() applicant!: Applicant;
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.candidate_history',
		isSubmitButtonShown: false,
	};
	isLoading = false;
	candidateHistoryList: ApplicantHistory[] = [];

	ngOnInit(): void {
		this.getCandidateHistory(this.jobSeekerData._id);
	}

	getCandidateHistory(jobSeekerId: string): any {
		this.isLoading = true;
		this.talentAcquisitionService.getCandidateHistory(jobSeekerId).subscribe((data: ApplicantHistory[]) => {
			this.candidateHistoryList = data;
			this.isLoading = false;
		});
	}
}
