import { Component, Input } from '@angular/core';
import { DelegatedUser, User } from '@shared/models/user.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { GlobalSyncService } from '@shared/services/global-sync.service';
import { AuthService } from 'src/app/modules/auth/auth.service';

@Component({
	selector: 'hyr-users-delegations-options-list',
	templateUrl: './users-delegations-options-list.component.html',
	styleUrls: ['./users-delegations-options-list.component.scss'],
})
export class UsersDelegationsOptionsListComponent {
	@Input() user: User | null = null;
	isDelegatedUsersSectionShown = false;

	constructor(
		private authService: AuthService,
		private globalSync: GlobalSyncService,
		private currentUserService: CurrentUserService,
	) {}

	switchToUsersDelegations({ delegationUserId }: { delegationUserId?: string }): void {
		this.authService.switchToUsersDelegations({ delegation_user: delegationUserId }).subscribe({
			next: () => {
				this.globalSync.broadcast('auth-change', {
					redirectTo: this.currentUserService.getUserDefaultPage(),
					userType: this.currentUserService.getUserType(),
				});
			},
			error: err => console.error('Delegation switch failed', err),
		});
	}

	trackByUser(_: number, item: DelegatedUser): string {
		return item?._id;
	}
}
