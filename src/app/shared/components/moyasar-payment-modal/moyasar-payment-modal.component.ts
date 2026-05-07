import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { JobSeekerJobsService } from 'src/app/modules/job-seeker/jobs/job-seeker-jobs.service';

@Component({
	selector: 'hyr-moyasar-payment-modal',
	templateUrl: './moyasar-payment-modal.component.html',
	styleUrls: ['./moyasar-payment-modal.component.scss'],
})
export class MoyasarPaymentModalComponent implements OnInit {
	@Input() applyPayload!: {
		job_post: string | null;
		questionnaires?: { _id: string; name: string; questions: DynamicInput[] }[];
		source?: string;
	};
	@Input() jobTitle!: string;
	@Input() applicantName!: string;
	@Input() email!: string;
	@Input() amount!: number;
	@Input() currency!: string;

	isLoading = false;
	modalSchema!: ModalWrapper;
	formGroup: FormGroup = new FormGroup({});
	acknowledgeInput: DynamicInput = {
		key: 'acknowledged',
		label: 'job_seeker.payment_acknowledgement',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: { hideTopLabel: true },
	};

	constructor(public modal: NgbActiveModal, private jobSeekerJobsService: JobSeekerJobsService) {}

	ngOnInit(): void {
		this.modalSchema = {
			title: 'job_seeker.confirm_and_pay_to_submit',
			submitLabel: 'job_seeker.proceed_to_payment',
			closeLabel: 'others.cancel',
			type: 'submit',
			isCloseButtonShown: true,
			isSubmitButtonShown: true,
			isSubmitButtonDisabled: true,
			withPadding: true,
			isHeaderWithBorder: true,
			scrollable: false,
		};
		this.formGroup.valueChanges.subscribe(value => {
			this.modalSchema = {
				...this.modalSchema,
				isSubmitButtonDisabled: !value?.acknowledged,
			};
		});
	}

	proceedToPayment(): void {
		if (!this.formGroup.value?.acknowledged) {
			return;
		}
		this.isLoading = true;
		this.jobSeekerJobsService.createApplicationPaymentInvoice({ payload: this.applyPayload }).subscribe({
			next: ({ url }) => {
				window.location.href = url;
			},
			error: () => {
				this.isLoading = false;
			},
		});
	}
}
