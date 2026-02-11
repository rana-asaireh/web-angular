import { Injectable, Injector } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ToastService } from '@shared/services/toast/toast.service';
import { DomSanitizer } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { SUPPRESS_ERRORS_FLAG } from '@shared/constants/general';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { LocalStorageService } from '@shared/services/local-storage/local-storage.service';
import { SocketService } from '@shared/services/socket/socket.service';
import { NextJsIntegrationService } from '@new-version-app/services/next-js-integration.service';
import { FORCE_LOGOUT, TOO_MANY_REQUESTS } from '@shared/constants/error';

@Injectable()
export class ErrorsInterceptor implements HttpInterceptor {
	translateService: TranslateService | null = null;
	isShowErrorMessage = true;

	// used for preventing duplication (especially 429)
	showErrors = new Map<string, number>();
	toastWindowMessageTime = 5000; // 5s

	constructor(
		private toastService: ToastService,
		private domSanitizer: DomSanitizer,
		private injector: Injector,
		private currentUserService: CurrentUserService,
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private modalService: NgbModal,
		private localStorageService: LocalStorageService,
		private socketService: SocketService,
		private nextJsIntegrationService: NextJsIntegrationService,
	) {
		setTimeout(() => {
			this.translateService = this.injector.get(TranslateService);
		});
	}

	hasTranslation(key: string): boolean {
		const translation = this.translateService?.instant(key);
		return translation !== key && translation !== '';
	}

	sendToastMessage({
		errorMessage,
		isHandleShowingMultipleErrorMessages,
		messageType,
	}: {
		errorMessage: string;
		isHandleShowingMultipleErrorMessages: boolean;
		messageType: string;
	}): void {
		this.domSanitizer.bypassSecurityTrustHtml(errorMessage);

		const translatedErrorMessage = this.translateService?.instant('validation.' + errorMessage);
		if (!translatedErrorMessage.includes('validation.')) {
			errorMessage = translatedErrorMessage;
		}
		errorMessage = errorMessage || this.translateService?.instant('others.api_error');
		if (!this.shouldShowError(errorMessage)) {
			return;
		}

		if (this.isShowErrorMessage) {
			this.toastService.show(errorMessage, {
				classname: `bg-${messageType || 'danger'} text-light`,
				html: true,
			});
		}

		if (isHandleShowingMultipleErrorMessages) {
			this.isShowErrorMessage = false;
		}
	}

	private shouldShowError(message: string): boolean {
		const now = Date.now();
		const lastShown = this.showErrors.get(message);
		if (lastShown && now - lastShown < this.toastWindowMessageTime) {
			return false;
		}
		this.showErrors.set(message, now);
		return true;
	}

	intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
		// do not send suppressErrors param to backend, we need to use it here only
		let suppressErrors = !!request.params.get(SUPPRESS_ERRORS_FLAG);

		return next.handle(request).pipe(
			catchError((error: HttpErrorResponse) => {
				// ⚠️ Handle "Too Many Requests" (429) with deduplication (works for both Blob and non-Blob)
				if (error.status === TOO_MANY_REQUESTS) {
					const dedupKey = 'too_many_requests';

					// if already shown recently → skip immediately
					if (!this.shouldShowError(dedupKey)) {
						return throwError(() => error);
					}

					if (error.error instanceof Blob) {
						error.error.text().then(text => {
							let blobMessage = 'others.api_error';
							try {
								const json = JSON.parse(text);
								blobMessage = json?.message || blobMessage;
							} catch {
								blobMessage = 'others.api_error';
							}

							this.toastService.show(this.translateService?.instant(blobMessage) || blobMessage, {
								classname: 'bg-danger text-light',
								html: true,
							});
						});
						return throwError(() => error);
					}

					const textMessage = error.error?.message || 'others.api_error';
					this.toastService.show(this.translateService?.instant(textMessage) || textMessage, {
						classname: 'bg-danger text-light',
						html: true,
					});
					return throwError(() => error);
				}

				if (!navigator.onLine) {
					const offlineMessage = this.translateService?.instant('others.offline_error');
					this.toastService.showToastMessage({
						message: offlineMessage,
						isWarning: true,
					});
					throw new Error(error.message);
				}

				const isHandleShowingMultipleErrorMessages = [
					'expired_system',
					'session_interrupted',
					'user_not_found',
					'account_banned',
					'force_logout',
				].includes(error?.error?.message);

				if (error.status === FORCE_LOGOUT) {
					this.currentUserService.clearUserDataAndSessionFromLocalStorage();
					this.nextJsIntegrationService
						.deleteCookie({ cookieName: 'CURRENT_USER' })
						.subscribe({ error: () => {} });

					this.socketService?.disconnectSocket();
					this.modalService.dismissAll();

					this.router.navigate(['auth'], {
						relativeTo: this.activatedRoute,
						queryParams: { isSessionInterrupted: true },
					});
					this.sendToastMessage({
						errorMessage: error.error?.message,
						isHandleShowingMultipleErrorMessages,
						messageType: error?.error?.message_type,
					});
					return throwError(() => error);
				}

				if (error?.error?.message === 'login.needed') {
					suppressErrors = true;
					this.localStorageService.setSessionStorageItem(
						'routeToRedirect',
						`${window.location.pathname}${window.location.search}`,
					);
				}

				// to handle when user session is interrupted or expired system
				if (
					[
						'session_interrupted',
						'Invalid token',
						'expired_system',
						'login.needed',
						'user_not_found',
						'account_banned',
					].includes(error?.error?.message)
				) {
					this.currentUserService.clearUserDataAndSessionFromLocalStorage();
					this.socketService?.disconnectSocket();
					this.router
						.navigate(['auth'], {
							relativeTo: this.activatedRoute,
							...(['session_interrupted'].includes(error?.error?.message) && {
								queryParams: { ['isSessionInterrupted']: true },
							}),
							...(['account_banned'].includes(error?.error?.message) && {
								queryParams: { ['isAccountBanned']: true },
							}),
						})
						.then(() => {
							// because there is a delayed requests and we need to show expired error message one time
							if (isHandleShowingMultipleErrorMessages) {
								setTimeout(() => {
									this.isShowErrorMessage = true;
								}, 5000);
							}
						});
					this.modalService.dismissAll();
				}
				// if TokenExpiredError, do not show error, refresh token will happen
				if (error.status !== 401 && !suppressErrors && error.error?.message !== 'login_account_banned') {
					let errorMessage = error?.error?.errors?.length ? '' : error?.error?.message;
					const messageType = error?.error?.message_type;

					if (error?.error?.errors?.length) {
						error?.error?.errors.forEach((er: any, index: number) => {
							// limit mat errors to 3 at once
							if (index <= 1) {
								errorMessage = this.translateService?.instant(
									this.hasTranslation('validation.' + er?.msg) ? 'validation.' + er?.msg : er?.msg,
									{ value: er?.value },
								);
								this.sendToastMessage({
									errorMessage,
									isHandleShowingMultipleErrorMessages,
									messageType,
								});
							}
						});
					} else {
						this.sendToastMessage({
							errorMessage,
							isHandleShowingMultipleErrorMessages,
							messageType,
						});
					}
				}

				return throwError(() => error);
			}),
		);
	}
}
