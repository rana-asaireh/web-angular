import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';

@Component({
	selector: 'hyr-apply-to-job-modal',
	templateUrl: './apply-to-job-modal.component.html',
	styleUrls: ['./apply-to-job-modal.component.scss'],
})
export class ApplyToJobModalComponent implements OnInit {
	formGroup = new FormGroup({});
	@Output() appliedToJob = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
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
		private talentAcquisitionService: TalentAcquisitionService,
	) {}

	ngOnInit(): void {
		this.formGroup.addControl('jobsList', this.inputsGenerator.generateFormControl(this.jobsList));
		this.getJobsList();
	}

	// get list of jobs to select the shortlist destination
	getJobsList(title: string = ''): any {
		this.talentAcquisitionService.getJobsList(title).subscribe((jobsList: any) => {
			this.jobsList.options = jobsList.docs.map((job: any) => {
				return {
					id: this.jobsList?.options?.length,
					key: job._id,
					value: job.basic_details.title,
				};
			});
		});
	}
	applyToJob(): void {
		// emit id of selected job
		this.appliedToJob.emit(this.formGroup.value?.jobsList);
	}
}
