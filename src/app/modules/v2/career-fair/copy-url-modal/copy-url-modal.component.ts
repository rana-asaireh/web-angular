import { Component, Input, OnInit } from '@angular/core';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { ToastService } from '@shared/services/toast/toast.service';

@Component({
	selector: 'hyr-copy-url-modal',
	templateUrl: './copy-url-modal.component.html',
	styleUrls: ['./copy-url-modal.component.scss'],
})
export class CopyUrlModalComponent implements OnInit {
	@Input() url = '';
	modalSchema!: ModalWrapper;
	isCopied = false;

	constructor(private toastService: ToastService) {}

	ngOnInit(): void {
		this.modalSchema = {
			title: 'others.copy_url',
			type: 'submit',
			isSubmitButtonShown: false,
		};
	}

	copyURL() {
		if (this.isCopied) {
			return;
		}
		if (!this.url) {
			this.toastMessage({ message: 'others.unable_to_copy_text', type: 'bg-danger' });
			return;
		}
		navigator.clipboard
			.writeText(this.url)
			.then(() => {
				this.isCopied = true;
				this.toastMessage({ message: 'others.copied', type: 'bg-success' });
				setTimeout(() => {
					this.isCopied = false;
				}, 2000);
			})
			.catch(() => {
				this.toastMessage({ message: 'others.unable_to_copy_text', type: 'bg-danger' });
			});
	}

	toastMessage({ message, type = '' }: { message: string; type?: string }): void {
		this.toastService.show(message, {
			classname: `text-light ${type}`,
		});
	}
}
