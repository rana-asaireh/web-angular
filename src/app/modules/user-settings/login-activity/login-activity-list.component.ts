import { Component, OnInit } from '@angular/core';
import { Session } from '@modules/user-settings/user-settings.models';
import { UserSettingsService } from '../user-settings.service';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TranslateService } from '@ngx-translate/core';
import { GlobalSyncService } from '@shared/services/global-sync.service';

@Component({
	selector: 'hyr-login-activity-list',
	templateUrl: './login-activity-list.component.html',
	styleUrls: ['./login-activity-list.component.scss'],
})
export class LoginActivityListComponent implements OnInit {
	sessions: Session[] = [];

	constructor(
		private userSettingsService: UserSettingsService,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
		private currentUserService: CurrentUserService,
		private translateService: TranslateService,
		private globalSync: GlobalSyncService,
	) {}

	ngOnInit(): void {
		this.initializeListPagination();
	}

	initializeListPagination(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.getLoginActivityList({ page: this.paginationService.pagination.page });
		});
	}

	getLoginActivityList({ page }: { page: number }): void {
		this.userSettingsService.getLoginActivityList({ page }).subscribe({
			next: data => {
				this.sessions = data?.docs || [];
				this.paginationService.setPagination(
					this.paginationService.pagination.page,
					data.totalDocs,
					data.limit,
				);
			},
		});
	}

	logout({ session }: { session: Session }): void {
		this.currentUserService.logOutSession({ sessionId: session?._id }).subscribe({
			next: () => {
				this.getLoginActivityList({ page: this.paginationService.pagination.page });
				this.globalSync.broadcast('auth-change', { redirectTo: '/auth' });
			},
		});
	}

	logOutAll(): void {
		this.currentUserService.logOutAllSessions().subscribe({
			next: () => {
				this.getLoginActivityList({ page: this.paginationService.pagination.page });
			},
		});
	}

	logOutAllSessions(): void {
		this.userSettingsService.openLogoutModal({
			title: this.translateService.instant('user_settings.logout_all_modal_title'),
			body: this.translateService.instant('user_settings.logout_all_modal_body'),
			submitLabel: this.translateService.instant('user_settings.logout'),
			onConfirm: () => this.logOutAll(),
		});
	}

	changePage(event: number): void {
		this.paginationService.changePage(event);
	}
}
