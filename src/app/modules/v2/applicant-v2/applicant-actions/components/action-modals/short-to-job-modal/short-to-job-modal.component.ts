import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-short-to-job-modal',
	templateUrl: './short-to-job-modal.component.html',
	styleUrls: ['./short-to-job-modal.component.scss'],
})
export class ShortToJobModalComponent implements OnInit {
	constructor(
		private inputsGenerator: InputsGeneratorService,
		private talentAcquisitionService: TalentAcquisitionService,
	) {}

	formGroup = new FormGroup({});
	@Output() shortedToJob = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.short_candidate_to_job',
		isSubmitButtonDisabled: !this.formGroup.valid,
	};
	jobsList: InputBase<string> = new Dropdown({
		key: 'jobsList',
		label: 'talent_acquisition.select_job',
		validation: { required: true },
		config: {
			isSearchable: true,
		},
	});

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

	shortToJob(): void {
		// emit id of selected job
		this.shortedToJob.emit(this.formGroup.value?.jobsList);
	}

	onClose(): void {
		this.closeModal.emit();
	}
}
