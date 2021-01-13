import { Component, OnInit } from '@angular/core';
import { CurrentUserService } from '../../services/current-user/current-user.service';

@Component({
	selector: 'hyr-header',
	templateUrl: './header.component.html',
	styleUrls: ['./header.component.scss'],
})
export class HeaderComponent implements OnInit {
	isNavbarCollapsed = false;

	constructor(private currentUser: CurrentUserService) {}

	ngOnInit(): void {}
}
