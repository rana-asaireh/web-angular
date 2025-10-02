import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { JobPost } from '@shared/models/job-post-item.model';
import { JobPostListService } from '../job-post-list.service';
import { AcceptProfileModalPayload } from '@shared/models/accept-profile-modal.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';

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

	@Input() hint?: string;
	modalSchema: ModalWrapper = {
		title: 'man_power_plan.rejection_job',
		submitLabel: 'others.reject',
		type: 'danger',
	};

	constructor(public modal: NgbActiveModal, private jobPostListService: JobPostListService) {}

	reason: DynamicInput = {
		key: 'reason',
		label: 'talent_acquisition.reason_for_rejection',
		placeholder: 'others.enter_v2',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		validations: { exists: true, min: 10 },
		config: {
			rows: 7,
		},
	};
	isTherePendingJobs = true;
	isLoading = false;

	ngOnInit(): void {
		if (this.selectAllJobs) {
			this.loadAllPendingJobs();
		}

		if (!this.editable) {
			this.form.controls.reason.setValue(this.text);
			this.form.controls.reason.disable();
		}
		this.modalSchema = {
			title: this.title || 'man_power_plan.rejection_job',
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
