import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { JobSeekerSettingsService } from '../../job-seeker/settings/job-seeker-settings.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { SocketService } from '@shared/services/socket/socket.service';

@Component({
	selector: 'hyr-jobseeker-privacy-settings',
	templateUrl: './jobseeker-privacy-settings.component.html',
	styleUrls: ['./jobseeker-privacy-settings.component.scss'],
})
export class JobseekerPrivacySettingsComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	isLoading = false;
	withdrawConsentSwitch: DynamicInput = {
		key: 'consent_withdrawal',
		label: 'job_seeker.withdraw_my_consent',
		config: { hideTopLabel: true, isSwitch: true },
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
	};

	constructor(
		private jobseekerSettingsService: JobSeekerSettingsService,
		private currentUserService: CurrentUserService,
		private socketService: SocketService,
	) {}

	ngOnInit(): void {
		this.withdrawConsentSwitch = {
			...this.withdrawConsentSwitch,
			value: !!this.currentUserService?.getUserData()?.user?.consent_withdrawal_date,
		};
	}

	updateJobseekerWithdrawalConsent(event: { event: { control: FormControl } }): void {
		const formControl = event.event.control;
		if (formControl.value) {
			const modalReference = this.jobseekerSettingsService.openSubmitModal({
				header: 'job_seeker.withdraw_consent',
				body: 'job_seeker.are_you_sure_you_want_to_withdraw',
			});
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
				this.logoutJobseeker();
			},
			() => {
				formControl.patchValue(!body.undo ? undefined : true);
				formControl.enable();
			},
		);
	}

	deleteJobseekerAccount(): void {
		const modalReference = this.jobseekerSettingsService.openSubmitModal({
			header: 'job_seeker.delete_account',
			body: 'job_seeker.are_you_sure_you_want_to_delete_account',
			hint: 'job_seeker.if_you_delete_the_data',
		});
		modalReference.result
			.then(() => {
				this.isLoading = true;
				this.jobseekerSettingsService.deleteAccount().subscribe(
					() => {
						this.logoutJobseeker();
						this.isLoading = false;
					},
					() => {
						this.isLoading = false;
					},
				);
			})
			.catch(() => {});
	}

	logoutJobseeker(): void {
		this.socketService?.disconnectSocket();
		this.currentUserService.handleUserLoggingOut({
			path: this.currentUserService.getUserAuthenticationPage(),
		});
	}
}
