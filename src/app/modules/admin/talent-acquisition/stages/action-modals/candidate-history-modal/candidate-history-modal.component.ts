import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Applicant, JobSeeker } from '@shared/models/applicant';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';

@Component({
	selector: 'hyr-candidate-history-modal',
	templateUrl: './candidate-history-modal.component.html',
	styleUrls: ['./candidate-history-modal.component.scss'],
})
export class CandidateHistoryModalComponent implements OnInit {
	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private processFilterService: ProcessFiltersService,
	) {}
	@Output() closeModal = new EventEmitter<any>();
	@Input() jobSeekerData!: JobSeeker;
	@Input() applicant!: Applicant;
	candidateHistoryList = [];

	ngOnInit(): void {
		this.getCandidateHistory(this.jobSeekerData._id);
	}

	getCandidateHistory(jobSeekerId: string): any {
		this.talentAcquisitionService.getCandidateHistory(jobSeekerId).subscribe((data: any) => {
			const response = this.processFilterService.parseResponse({ data, page: 1 });
			this.candidateHistoryList = response.responseData.docs;
		});
	}
}
