import { Component, ContentChild, EventEmitter, Input, OnChanges, Output, TemplateRef } from '@angular/core';
import { ToastService } from '@shared/services/toast/toast.service';

@Component({
	selector: 'hyr-copy',
	templateUrl: './copy.component.html',
	styleUrls: ['./copy.component.scss'],
})
export class CopyComponent implements OnChanges {
	@Input() message = '';
	@Output() copyClicked = new EventEmitter();
	@ContentChild('itemTemplate') itemTemplateRef!: TemplateRef<any>;
	isCopied = false;
	constructor(private toastService: ToastService) {}

	ngOnChanges(): void {}

	copyText(): void {
		if (this.isCopied) {
			return;
		}

		navigator.clipboard
			.writeText(this.message)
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
