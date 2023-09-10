import { Component, ContentChild, EventEmitter, Input, Output, TemplateRef } from '@angular/core';
import { ToastService } from '@shared/services/toast/toast.service';

@Component({
	selector: 'hyr-copy',
	templateUrl: './copy.component.html',
	styleUrls: ['./copy.component.scss'],
})
export class CopyComponent {
	@Input() valueToCopy = '';
	@Input() label = '';
	@Input() icon = '';
	@Input() background = 'bg-border';
	@Input() appendedToTextInput = false;
	@Input() textColor = 'text-color';
	@Output() copyClicked = new EventEmitter();
	@ContentChild('itemTemplate') itemTemplateRef!: TemplateRef<any>;
	isCopied = false;
	document = document;
	constructor(private toastService: ToastService) {}

	copyText(): void {
		if (this.isCopied) {
			return;
		}

		navigator.clipboard
			.writeText(this.valueToCopy)
			.then(() => {
				this.isCopied = true;
				setTimeout(() => {
					this.isCopied = false;
				}, 1000);
			})
			.catch(() => {
				this.toastService.show('others.unable_to_copy_text', {
					classname: 'bg-danger text-light',
				});
			});
	}
}
