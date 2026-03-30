import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-close-job-post-modal',
	templateUrl: './close-job-post-modal.component.html',
	styleUrls: ['./close-job-post-modal.component.scss'],
})
export class CloseJobPostModalComponent implements OnInit {
	@Input() hiringManagers!: string[];
	@Input() confirmationMessage?: string;
	@Input() isMoveCandidateAction = false;
	formGroup: FormGroup = new FormGroup({});
	sendEmail: DynamicInput = {
		key: 'send_email',
		label: 'man_power_plan.send_regret_email_to_candidates_v1',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
			removeControllerOnDestroy: true,
		},
	};
	sendToUnsuccessfulToggle: DynamicInput = {
		key: 'send_to_unsuccessful',
		label: 'man_power_plan.send_to_unsuccessful',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	notifyHiringManagers: DynamicInput = {
		key: 'notify_hiring_managers',
		label: 'man_power_plan.notify_hiring_managers',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	sendRejectionReasonInput: DynamicInput = {
		key: 'share_rejection_reason',
		label: 'talent_acquisition.share_rejection_reason',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
			removeControllerOnDestroy: true,
		},
	};
	modalSchema: ModalWrapper = {
		title: 'man_power_plan.close_job_post_confirmation',
		submitLabel: 'man_power_plan.yes',
		closeLabel: 'man_power_plan.no',
		scrollable: false,
		isCloseButtonShown: false,
		isSubmitButtonShown: false,
	};
	websiteSettings!: WebsiteSettings;

	constructor(public modal: NgbActiveModal, private websiteSettingsService: WebsiteSettingsService) {}

	ngOnInit(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}
	closeJobPost({ closeJob }: { closeJob: boolean }): void {
		this.formGroup.markAllAsTouched();
		if (!this.formGroup.valid) {
			return;
		}
		if (!closeJob) {
			this.modal.close({ closeJob });
			return;
		}
		const {
			send_email,
			send_to_unsuccessful,
			notify_hiring_managers,
			rejection_reason,
			caused_by,
			reason,
			share_rejection_reason,
		} = this.formGroup.value;
		this.modal.close({
			closeJob,
			send_email: !!send_email,
			move_to_unsuccessful_stage: !!send_to_unsuccessful,
			notify_hiring_managers: !!notify_hiring_managers,
			share_rejection_reason: !!share_rejection_reason,
			...(send_to_unsuccessful && {
				rejection_reason,
				caused_by,
				reason,
			}),
		});
	}

	closeModal() {
		this.modal.dismiss();
	}
}
