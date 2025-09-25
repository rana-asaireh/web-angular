import { Component, Input } from '@angular/core';
import { DelegatedUser, User } from '@shared/models/user.model';
import { AuthService } from 'src/app/modules/auth/auth.service';

@Component({
	selector: 'hyr-users-delegations-options-list',
	templateUrl: './users-delegations-options-list.component.html',
	styleUrls: ['./users-delegations-options-list.component.scss'],
})
export class UsersDelegationsOptionsListComponent {
	@Input() user: User | null = null;
	isDelegatedUsersSectionShown = false;

	constructor(private authService: AuthService) {}

	switchToUsersDelegations({ delegationUserId }: { delegationUserId?: string }): void {
		this.authService.switchToUsersDelegations({ delegation_user: delegationUserId }).subscribe();
	}

	trackByUser(_: number, item: DelegatedUser): string {
		console.log(item);
		return item?._id;
	}
}
