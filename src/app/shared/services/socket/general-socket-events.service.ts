import { Injectable } from '@angular/core';
import { ModalService } from '@shared/components/modal/modal.service';
import { decrypt } from '@shared/utilities/crypto.util';
import { CurrentUserService } from '../current-user/current-user.service';

// This service is used for general socket-related actions across the entire system,
// and is not specific to any single page.

@Injectable({
	providedIn: 'root',
})
export class GeneralSocketEventsHandlerService {
	constructor(private modalService: ModalService, private currentUserService: CurrentUserService) {}

	handleAdminUpdated({ user }: { user: string }): void {
		const decryptedUser = decrypt({ text: user });
		this.currentUserService.updateUserDataInLocalStorage(JSON.parse(decryptedUser));
		const modalRef = this.modalService.openConfirmationModal({
			body: 'user_settings.settings_updated_reload',
		});
		modalRef.componentInstance.header = 'user_settings.update_confirmation';
		modalRef.componentInstance.submitLabel = 'user_settings.reload_page';
		modalRef.componentInstance.formSubmitted.subscribe(() => {
			window.location.reload();
		});
	}
}
