import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MICROSOFT_ACTIONS } from '@shared/constants/users';
import { User } from '@shared/models/user.model';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { MicrosoftService } from 'src/app/modules/admin/users/services/microsoft.service';
import { MicrosoftTokenResponse } from '@shared/models/microsoft.model';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-link-with-microsoft',
	templateUrl: './link-with-microsoft.component.html',
	styleUrls: ['./link-with-microsoft.component.scss'],
})
export class LinkWithMicrosoftComponent implements OnInit {
	@Input() user!: User;
	@Input() websiteSettings!: WebsiteSettings;
	@Output() userUpdated: EventEmitter<void> = new EventEmitter();
	loading = false;

	constructor(
		private usersService: UsersService,
		private route: ActivatedRoute,
		private toastService: ToastService,
		private router: Router,
		private microsoftService: MicrosoftService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.route.queryParamMap.subscribe(params => {
			if (params.get('code')) {
				this.loading = true;
				// Login successful
				const code = params.get('code');
				this.microsoftService.generateAccessToken(code || '', this.websiteSettings).subscribe(
					(tokenResponse: MicrosoftTokenResponse) => {
						this.usersService
							.updateMicrosoftAuthentication(MICROSOFT_ACTIONS.LOGIN, tokenResponse)
							.subscribe(
								() => {
									this.loading = false;
									this.userUpdated.emit();
									this.router.navigate([], {
										queryParams: {},
									});
									this.toastService.show(
										this.translateService.instant('user_settings.account_connected_successfully'),
										{
											classname: 'bg-success text-light',
										},
									);
								},
								() => {
									this.loading = false;
								},
							);
					},
					(error: HttpErrorResponse) => {
						this.loading = false;
						if (error?.error?.error_description) {
							this.toastService.show(error.error.error_description, {
								classname: 'bg-danger text-light',
							});
						}
					},
				);
			} else if (params.get('error')) {
				// Login Failed
				const error =
					params.get('error_description') ||
					params.get('error') ||
					'Error occurred while logining it to your microsoft account';
				this.toastService.show(error, {
					classname: 'bg-danger text-light',
				});
			}
		});
	}

	enableMsLogin(): void {
		this.microsoftService.redirectToLogin(this.websiteSettings);
	}

	revokeMsLogin(): void {
		this.loading = true;
		this.usersService.updateMicrosoftAuthentication(MICROSOFT_ACTIONS.LOGOUT, {}).subscribe(() => {
			this.loading = false;
			this.userUpdated.emit();
			this.toastService.show(this.translateService.instant('user_settings.account_disconnected_successfully'), {
				classname: 'bg-success text-light',
			});
		});
	}
}
