import { LeftNavService } from '@shared/components/left-nav/left-nav.service';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CurrentUserService } from '../../services/current-user/current-user.service';

@Component({
	selector: 'hyr-header',
	templateUrl: './header.component.html',
	styleUrls: ['./header.component.scss'],
})
export class HeaderComponent implements OnInit {
	@Input() showBurgerMenu = false;
	@Output() showNotificationPanelClicked = new EventEmitter();
	isNavbarCollapsed = true;
	isAuthenticated = false;

	constructor(private currentUserService: CurrentUserService, private leftNavService: LeftNavService) {}

	ngOnInit(): void {
		this.isAuthenticated = this.currentUserService.isCurrentUserLoggedIn();
	}

	triggerLeftNavDisplay(): void {
		this.leftNavService.triggerLeftNavDisplay();
	}

	switchLanguage(lang: string): void {
		this.currentUserService.switchLanguage(lang);
	}
}
