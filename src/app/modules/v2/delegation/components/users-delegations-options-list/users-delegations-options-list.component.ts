import { Component, Input, OnInit } from '@angular/core';
import { User } from '@shared/models/user.model';
import { AuthService } from 'src/app/modules/auth/auth.service';

@Component({
	selector: 'hyr-users-delegations-options-list',
	templateUrl: './users-delegations-options-list.component.html',
	styleUrls: ['./users-delegations-options-list.component.scss'],
})
export class UsersDelegationsOptionsListComponent implements OnInit {
	@Input() user: User | null = null;
	isDelegatedUsersSectionShown = false;

	constructor(private authService: AuthService) {}

	ngOnInit(): void {}

	switchToUsersDelegations({ delegationUserId }: { delegationUserId?: string }): void {
		this.authService.switchToUsersDelegations({ delegation_user: delegationUserId }).subscribe();
	}
}
