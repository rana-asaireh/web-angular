import { Component, OnDestroy } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { AuthService } from '@modules/auth/auth.service';
import { NafathLoginResponseDto, NafathLoginStatus } from '@modules/auth/models/nafath-login-response.dto';
import { NafathService } from '@modules/auth/services/nafath.service';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { SOCKET_CHANNELS } from '@shared/constants/socket';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-nafath-login-modal',
	templateUrl: './nafath-login-modal.component.html',
	styleUrls: ['./nafath-login-modal.component.scss'],
})
export class NafathLoginModalComponent implements OnDestroy {
	formGroup = new FormGroup({});
	modalSchema: ModalWrapper = {
		title: 'login.nafath_login',
		isCloseButtonShown: true,
		scrollable: false,
		submitLabel: 'login.submit_login_request',
	};
	idInput: DynamicInput = {
		label: 'login.id',
		key: 'id',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	isLoading = false;
	randomNumber = '';

	constructor(private nafathService: NafathService, private authService: AuthService) {}

	submitForm(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.invalid) {
			return;
		}
		this.isLoading = true;
		const { id } = this.formGroup.value;
		this.nafathService.nafathLogin({ id }).subscribe(({ transId, random }) => {
			this.nafathService
				.initSocket({ transId })
				.on(SOCKET_CHANNELS.NAFATH_UPDATE_STATUS, (data: NafathLoginResponseDto) => {
					if (data.status === NafathLoginStatus.COMPLETED) {
						if (data.login_response) {
							this.authService.handleLoginSuccess({ userData: data.login_response });
							this.closeModal();
							return;
						} else {
							this.nafathService.openEmailDialog({ id, transId, random }).subscribe(() => {
								this.closeModal();
							});
						}
					}
				});
			this.randomNumber = random;
		});
	}

	closeModal(): void {
		this.nafathService.closeSocket();
	}

	ngOnDestroy(): void {
		this.nafathService.closeSocket();
	}
}
