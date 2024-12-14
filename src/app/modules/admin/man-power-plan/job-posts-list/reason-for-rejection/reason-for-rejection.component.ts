import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { JOB_STATUS } from '@shared/constants/jobs';
import { JobPost } from '@shared/models/job-post-item.model';

@Component({
	selector: 'hyr-reason-for-rejection',
	templateUrl: './reason-for-rejection.component.html',
	styleUrls: ['./reason-for-rejection.component.scss'],
})
export class ReasonForRejectionComponent implements OnInit {
	@ViewChild('reasonForRejection') reasonForRejection: any;
	@Input() text = '';
	@Input() editable = true;
	@Input() form: FormGroup = new FormGroup({});
	@Input() min?: number;
	@Input() selectedJobs: string[] = [];
	@Input() allSelected = false;
	@Input() jobPostList: JobPost[] = [];
	modalSchema: ModalWrapper = {
		title: 'man_power_plan.reason_for_rejection_title',
		submitLabel: 'others.reject',
		type: 'danger',
	};

	constructor(public modal: NgbActiveModal, private inputsGeneratorService: InputsGeneratorService) {}

	reason: InputBase<string> = new TextArea({
		key: 'reason',
		label: '',
		placeholder: 'others.enter_v2',
		validation: { required: true },
		config: {
			rows: 7,
		},
	});
	jobsListExists = true;

	ngOnInit(): void {
		this.jobsListExists =
			(this.allSelected &&
				this.jobPostList &&
				this.jobPostList.some(job => job?.latest_status?.status?.name === JOB_STATUS.REQUESTED_PENDING)) ||
			(this.selectedJobs && this.selectedJobs.length > 0);

		if (this.min && this.reason.validation) {
			this.reason.validation.min = this.min;
		}
		this.form.addControl('reason', this.inputsGeneratorService.generateFormControl(this.reason));
		if (!this.editable) {
			this.form.controls.reason.setValue(this.text);
			this.form.controls.reason.disable();
		}
	}
}
