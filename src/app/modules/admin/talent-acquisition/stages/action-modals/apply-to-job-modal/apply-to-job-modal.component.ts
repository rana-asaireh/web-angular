import { CandidateSearchService } from '../../../candidate-search/services/candidate-search.service';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-apply-to-job-modal',
	templateUrl: './apply-to-job-modal.component.html',
	styleUrls: ['./apply-to-job-modal.component.scss'],
})
export class ApplyToJobModalComponent implements OnInit {
	@Input() currentJobPost?: string;
	@Output() appliedToJob = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	formGroup = new FormGroup({});
	jobsList: InputBase<string> = new Dropdown({
		key: 'jobsList',
		label: 'candidate_search.select_job',
		validation: { required: true },
		config: {
			isSearchable: true,
		},
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private candidateSearchService: CandidateSearchService,
	) {}

	ngOnInit(): void {
		this.formGroup.addControl('jobsList', this.inputsGenerator.generateFormControl(this.jobsList));
		this.getJobsList();
	}

	// get list of jobs to select the applied stage destination
	getJobsList(event?: any): any {
		this.candidateSearchService
			.getJobsList(this.currentJobPost || '', event?.data?.term)
			.subscribe((jobsList: any) => {
				this.jobsList.options = jobsList.docs.map((job: any, index: any) => {
					return {
						id: index,
						key: job._id,
						value: job.basic_details.title + (job.job_code ? ` (${job.job_code})` : ''),
					};
				});
			});
	}

	applyToJob(): void {
		// emit id of selected job
		this.appliedToJob.emit(this.formGroup.value?.jobsList);
	}
}
