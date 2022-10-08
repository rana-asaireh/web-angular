import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-close-job-post-modal',
	templateUrl: './close-job-post-modal.component.html',
	styleUrls: ['./close-job-post-modal.component.scss'],
})
export class CloseJobPostModalComponent implements OnInit {
	formGroup!: FormGroup;
	sendEmail = new Checkbox({
		key: 'send_email',
		label: 'man_power_plan.send_regret_email_to_candidates',
		value: false,
		config: {
			hideTopLabel: true,
		},
	});
	modalSchema: ModalWrapper = {
		title: 'man_power_plan.close_job_post_confirmation',
		submitLabel: 'others.ok',
		type: 'submit',
		submitDisabled: false,
	};

	constructor(private inputsGenerator: InputsGeneratorService, public modal: NgbActiveModal) {}

	ngOnInit(): void {
		this.formGroup = this.inputsGenerator.generateFormGroup([this.sendEmail]);
	}

	closeJobPost(): void {
		this.modal.close(this.formGroup.value.send_email || false);
	}
}
