import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { USER_TYPES } from '@shared/constants/users';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-user-settings',
	templateUrl: './user-settings.component.html',
	styleUrls: ['./user-settings.component.scss'],
})
export class UserSettingsComponent implements OnInit {
	USER_TYPES = USER_TYPES;
	constructor(public router: Router, public currentUserService: CurrentUserService) {}

	ngOnInit(): void {}
}
