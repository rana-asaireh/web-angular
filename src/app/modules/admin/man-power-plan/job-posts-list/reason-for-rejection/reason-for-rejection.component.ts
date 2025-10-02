import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { JobPost } from '@shared/models/job-post-item.model';
import { JobPostListService } from '../job-post-list.service';
import { AcceptProfileModalPayload } from '@shared/models/accept-profile-modal.model';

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
	@Input() selectAllJobs = false;
	@Input() jobPostList: JobPost[] = [];
	@Input() title?: string;
	@Input() submitLabel?: string;
	@Input() onAcceptReject!: (result: AcceptProfileModalPayload) => void;

	modalSchema: ModalWrapper = {
		title: 'man_power_plan.reason_for_rejection_title',
		submitLabel: 'others.reject',
		type: 'danger',
	};

	constructor(
		public modal: NgbActiveModal,
		private inputsGeneratorService: InputsGeneratorService,
		private jobPostListService: JobPostListService,
	) {}

	reason: InputBase<string> = new TextArea({
		key: 'reason',
		label: '',
		placeholder: 'others.enter_v2',
		validation: { required: true },
		config: {
			rows: 7,
		},
	});
	isTherePendingJobs = true;
	isLoading = false;

	ngOnInit(): void {
		if (this.selectAllJobs) {
			this.loadAllPendingJobs();
		}

		if (this.min && this.reason.validation) {
			this.reason.validation.min = this.min;
		}
		this.form.addControl('reason', this.inputsGeneratorService.generateFormControl(this.reason));
		if (!this.editable) {
			this.form.controls.reason.setValue(this.text);
			this.form.controls.reason.disable();
		}
		this.modalSchema = {
			title: this.title || 'man_power_plan.reason_for_rejection_title',
			submitLabel: this.submitLabel || 'others.reject',
			type: 'danger',
		};
	}

	loadAllPendingJobs(): void {
		this.isLoading = true;
		this.jobPostListService
			.getAllPendingJobs({
				ids: [],
				fetch_only: true,
			})
			.subscribe(
				responses => {
					this.jobPostList = responses;
					this.isTherePendingJobs = this.jobPostList.length > 0;
					this.isLoading = false;
				},
				() => {
					this.isLoading = false;
				},
			);
	}

	handleSubmit(): void {
		if (this.onAcceptReject) {
			this.onAcceptReject({ reason: this.form.value.reason, comment: '' });
		}
		this.modal.close();
	}
}
