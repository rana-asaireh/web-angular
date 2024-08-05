import { ErrorHandler, Injectable } from '@angular/core';
import { CurrentUserService } from '../current-user/current-user.service';
import { GOOGLE_TAGS_EVENTS } from '@shared/constants/google-tags-manager';

@Injectable()
export class GlobalErrorHandlerService implements ErrorHandler {
	constructor(private currentUserService: CurrentUserService) {}
	handleError(error: Error): void {
		console.error(error);
		// Trigger a custom event for GTM
		this.currentUserService.pushDataLayer({
			event: GOOGLE_TAGS_EVENTS.ERROR_OCCURED,
			error_occurred_message: error.message || 'Unknown error',
			stack_trace: error.stack || '',
		});
	}
}
