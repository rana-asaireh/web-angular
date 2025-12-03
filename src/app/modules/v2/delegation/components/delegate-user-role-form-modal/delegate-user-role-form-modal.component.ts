import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { UsersService } from '../../../../admin/users/services/users.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { User } from '@shared/models/user.model';

@Component({
	selector: 'hyr-delegate-user-role-form-modal',
	templateUrl: './delegate-user-role-form-modal.component.html',
	styleUrls: ['./delegate-user-role-form-modal.component.scss'],
})
export class DelegateUserRoleFormModalComponent {
	@Input() userData!: User;
	@Input() isGrantedUsersListType = false;
	modalSchema: ModalWrapper = {
		title: 'settings.admin.edit_user_delegation',
		submitLabel: 'others.update',
		type: 'submit',
		scrollable: false,
	};
	isLoading = false;
	delegateUserFormGroup: FormGroup = new FormGroup({});

	constructor(
		private userService: UsersService,
		private toastService: ToastService,
		private activeModal: NgbActiveModal,
		private translateService: TranslateService,
	) {}

	onSubmit(): void {
		this.delegateUserFormGroup.markAllAsTouched();
		if (!this.delegateUserFormGroup.valid) {
			return;
		}
		this.isLoading = true;
		this.userService
			.updateUserDelegation({
				userId: this.userData?._id,
				payload: this.userService.generateUserDelegationPayload({
					delegateUserFormGroup: this.delegateUserFormGroup,
				}),
			})
			.subscribe(
				() => {
					this.onSubmitSuccess();
				},
				() => {
					this.isLoading = false;
				},
			);
	}

	onSubmitSuccess(): void {
		this.activeModal.close({ isOnSubmitSuccess: true });
		this.toastService.show(this.translateService.instant('settings.admin.users.create.user_updated_success'), {
			classname: 'bg-success text-light',
		});
		this.isLoading = false;
	}
}
