import { Component, Input, OnInit } from '@angular/core';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { AccessRequestStatus, AdminAccessRequest } from '../../models/admin-access-request.model';
import { FormGroup } from '@angular/forms';
import { DynamicInput, SearchEvent } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { RolesService } from '@modules/admin/roles/services/roles.service';
import { AdminAccessRequestsService } from '../../services/admin-access-requests.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Roles } from '@shared/models/user.model';

@Component({
	selector: 'hyr-update-access-request-status-modal',
	templateUrl: './update-access-request-status-modal.component.html',
	styleUrls: ['./update-access-request-status-modal.component.scss'],
})
export class UpdateAccessRequestStatusModalComponent implements OnInit {
	@Input() adminAccessRequest!: AdminAccessRequest;
	@Input() status!: AccessRequestStatus;
	AccessRequestStatus = AccessRequestStatus;
	isLoading = false;
	modalSchema!: ModalWrapper;
	formGroup = new FormGroup({});
	rolesInput: DynamicInput = {
		key: 'roles',
		label: 'settings.roles.roles',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: {
			exists: true,
		},
		config: {
			multiple: true,
		},
	};
	reasonInput: DynamicInput = {
		key: 'reason',
		label: 'talent_acquisition.reason',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		validations: {
			min: 10,
			exists: true,
		},
	};

	constructor(
		public modal: NgbActiveModal,
		private rolesService: RolesService,
		private adminAccessRequestsService: AdminAccessRequestsService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.initModal();
		this.initInputs();
	}

	initModal(): void {
		this.modalSchema = {
			title: 'others.confirmation',
			submitLabel: 'others.yes',
			closeLabel: 'others.no',
			type: this.status === AccessRequestStatus.ACCEPTED ? 'submit' : 'danger',
			isSubmitButtonShown: true,
			scrollable: false,
		};
	}

	initInputs(): void {
		if (this.status === AccessRequestStatus.ACCEPTED) {
			this.reasonInput = {
				...this.reasonInput,
				validations: {},
			};
			this.loadRoles();
		} else {
			this.reasonInput = {
				...this.reasonInput,
				validations: {
					exists: true,
					min: 10,
				},
			};
		}
	}

	loadRoles($event?: SearchEvent): void {
		this.rolesService
			.get({
				name: $event?.data?.term || '',
			})
			.subscribe((roles: Roles) => {
				this.rolesInput = {
					...this.rolesInput,
					options: this.rolesService.mapRolesToOptions({ roles: roles.docs }),
				};
			});
	}

	confirmClicked(): void {
		this.formGroup.markAllAsTouched();
		if (!this.formGroup.valid) {
			return;
		}
		this.updateAdminAccessRequestStatus();
	}

	updateAdminAccessRequestStatus(): void {
		this.isLoading = true;
		if (this.adminAccessRequest) {
			const { reason, roles } = this.formGroup.value as { roles?: string[]; reason?: string };
			const body = {
				reason,
				roles,
				status: this.status,
			};
			this.adminAccessRequestsService.updateStatus(this.adminAccessRequest._id, body).subscribe(
				() => {
					this.toastService.showToastMessage({
						message: this.translateService.instant(
							`settings.admin.access_requests.admin_access_request_${body.status}`,
						),
					});
					this.modal.close();
				},
				() => {
					this.isLoading = false;
				},
			);
		}
	}

	closeClicked(): void {
		this.modal.dismiss();
	}
}
