import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Applicant, JobSeeker } from '@shared/models/applicant';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';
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
	candidateHistoryList: ApplicantHistory[] = [];

	ngOnInit(): void {
		this.getCandidateHistory(this.jobSeekerData._id);
	}

	getCandidateHistory(jobSeekerId: string): any {
		this.talentAcquisitionService.getCandidateHistory(jobSeekerId).subscribe((data: ApplicantHistory[]) => {
			this.candidateHistoryList = data;
		});
	}
}
