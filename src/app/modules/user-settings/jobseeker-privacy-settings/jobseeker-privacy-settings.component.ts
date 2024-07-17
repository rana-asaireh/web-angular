import { AfterViewInit, Component } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { JobSeekerSettingsService } from '../../job-seeker/settings/job-seeker-settings.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-jobseeker-privacy-settings',
	templateUrl: './jobseeker-privacy-settings.component.html',
	styleUrls: ['./jobseeker-privacy-settings.component.scss'],
})
export class JobseekerPrivacySettingsComponent implements AfterViewInit {
	formGroup: FormGroup = new FormGroup({});
	isLoading = false;
	withdrawConsentSwitch: DynamicInput = {
		key: 'consent_withdrawal',
		label: 'job_seeker.withdraw_my_consent',
		config: { hideTopLabel: true, isSwitch: true },
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
	};

	constructor(
		private modalService: NgbModal,
		private translateService: TranslateService,
		private jobseekerSettingsService: JobSeekerSettingsService,
		private currentUserService: CurrentUserService,
	) {}

	ngAfterViewInit(): void {
		this.formGroup
			.get('consent_withdrawal')
			?.patchValue(!!this.currentUserService?.getUserData()?.user?.consent_withdrawal_date);
	}

	updateJobseekerWithdrawalConsent(event: { event: { control: FormControl } }): void {
		const formControl = event.event.control;
		if (formControl.value) {
			const modalReference = this.modalService.open(ModalComponent, {
				ariaLabelledBy: 'modal-basic-title',
				centered: true,
			});
			modalReference.componentInstance.header = this.translateService.instant('job_seeker.withdraw_consent');
			modalReference.componentInstance.body = this.translateService.instant(
				'job_seeker.are_you_sure_you_want_to_withdraw',
			);
			modalReference.componentInstance.hint = this.translateService.instant(
				'job_seeker.your_data_will_be_deleted',
			);
			modalReference.componentInstance.confirmationType = 'submit';
			modalReference.componentInstance.submitLabel = 'others.yes';
			modalReference.componentInstance.closeLabel = 'others.no';
			modalReference.result
				.then(() => {
					formControl.disable();
					this.hitWithdrawConsentApi({ undo: false }, formControl);
				})
				.catch(() => {
					formControl.enable();
					formControl.patchValue(undefined);
				});
		} else {
			this.hitWithdrawConsentApi({ undo: true }, formControl);
		}
	}

	hitWithdrawConsentApi(body: { undo: boolean }, formControl: FormControl): void {
		this.jobseekerSettingsService.withdrawConsent(body).subscribe(
			() => {
				formControl.enable();
			},
			() => {
				formControl.patchValue(!body.undo ? undefined : true);
				formControl.enable();
			},
		);
	}
}
