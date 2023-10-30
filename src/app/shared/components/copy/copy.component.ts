import { Component, Input } from '@angular/core';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { CopyText } from '@shared/models/copy-text.model';
@Component({
	selector: 'hyr-copy',
	templateUrl: './copy.component.html',
	styleUrls: ['./copy.component.scss'],
})
export class CopyComponent {
	@Input() copyText!: CopyText;
	@Input() label = '';
	@Input() icon = '';
	isCopied = false;

	constructor(private toastService: ToastService, public translateService: TranslateService) {}

	copyTextClicked(): void {
		if (this.isCopied) {
			return;
		}
		navigator.clipboard
			.writeText(this.copyText.text)
			.then(() => {
				this.isCopied = true;

				this.toastService.show(this.translateService.instant(this.copyText.msg?.success ?? 'settings.copied'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
				setTimeout(() => {
					this.isCopied = false;
				}, TOAST_DEFAULT_DELAY);
			})
			.catch(() => {
				this.toastService.show(
					this.translateService.instant(this.copyText.msg?.error ?? 'others.unable_to_copy'),
					{
						classname: 'bg-danger text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);
			});
	}
}
