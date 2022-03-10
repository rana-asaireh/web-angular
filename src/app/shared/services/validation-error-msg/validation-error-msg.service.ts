import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
	providedIn: 'root',
})
export class ValidationMsgService {
	constructor(private translateService: TranslateService) {}

	getValidationMsgFromErrorResponse(error: HttpErrorResponse): string {
		let errorMsg = error?.error?.message ? this.translateService?.instant(error?.error?.message || '') : '';
		const translatedErrorMessage = this.translateService?.instant('validation.' + errorMsg);
		if (!translatedErrorMessage.includes('validation.')) {
			errorMsg = translatedErrorMessage;
		}
		if (error?.error?.errors?.length) {
			error?.error?.errors.forEach((er: any, index: number) => {
				// limit mat errors to 3 at once
				if (index <= 2) {
					errorMsg +=
						'<br>' + (index + 1) + '. ' + this.translateService?.instant('validation.' + er?.msg || '');
				}
				return;
			});
		}
		return errorMsg;
	}
}
