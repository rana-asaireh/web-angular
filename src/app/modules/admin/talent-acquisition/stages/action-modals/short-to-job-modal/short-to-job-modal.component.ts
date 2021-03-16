import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-short-to-job-modal',
	templateUrl: './short-to-job-modal.component.html',
	styleUrls: ['./short-to-job-modal.component.scss'],
})
export class ShortToJobModalComponent implements OnInit {
	constructor(private inputsGenerator: InputsGeneratorService) {}

	formGroup = new FormGroup({});
	@Output() shortToJob = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	jobsList: InputBase<string> = new Dropdown({
		key: 'jobsList',
		label: 'talent_acquisition.select_job',
		validation: { required: true },
	});

	ngOnInit(): void {
		this.formGroup.addControl('jobsList', this.inputsGenerator.generateFormControl(this.jobsList));
	}
}
