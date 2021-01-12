import { Component, OnInit } from '@angular/core';
import { UsersService } from '../services/users.service';
import { UsersListInterface, UserInterface } from '../models/users.models';
@Component({
	selector: 'hyr-users-list',
	templateUrl: './users-list.component.html',
	styleUrls: ['./users-list.component.scss'],
})
export class UsersListComponent implements OnInit {
	usersList: UsersListInterface = {};
	constructor(private usersService: UsersService) {}
	ngOnInit(): void {
		this.usersService.getUsersList().subscribe((res: UsersListInterface) => {
			this.usersList = res;
		});
	}
}
