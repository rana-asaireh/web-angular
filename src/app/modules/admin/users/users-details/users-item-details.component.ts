import { Component, Input, OnInit } from '@angular/core';
import { User } from '@shared/models/user.model';

@Component({
	selector: 'hyr-users-item-details',
	templateUrl: './users-item-details.component.html',
	styleUrls: ['./users-item-details.component.scss'],
})
export class UserItemDetailsComponent implements OnInit {
	@Input() user!: User;

	ngOnInit(): void {}
}
