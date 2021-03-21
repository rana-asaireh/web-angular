import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Jobseeker } from '@shared/models/applicant';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';

@Component({
	selector: 'hyr-candidate-history-modal',
	templateUrl: './candidate-history-modal.component.html',
	styleUrls: ['./candidate-history-modal.component.scss'],
})
export class CandidateHistoryModalComponent implements OnInit {
	constructor(private talentAcquisitionService: TalentAcquisitionService) {}
	@Output() closeModal = new EventEmitter<any>();
	@Input() jobSeekerData!: Jobseeker;
	candidateHistoryList = [];

	ngOnInit(): void {
		console.log(this.jobSeekerData);
		this.getCandidateHistory(this.jobSeekerData._id);
	}

	getCandidateHistory(jobSeekerId: string): any {
		this.talentAcquisitionService.getCandidateHistory(jobSeekerId).subscribe((data: any) => {
			this.candidateHistoryList = data;
		});
	}
}
