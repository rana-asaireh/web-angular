import { Component, Input, OnInit } from '@angular/core';
import { Profile } from '@shared/models/profile.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-application-profile',
	templateUrl: './application-profile.component.html',
	styleUrls: ['./application-profile.component.scss'],
})
export class ApplicationProfileComponent implements OnInit {
	@Input() fields: Profile | undefined;

	constructor(public currentUserService: CurrentUserService) {}

	ngOnInit(): void {}
}
