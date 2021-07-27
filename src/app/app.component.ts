import { Component, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
@Component({
	selector: 'hyr-root',
	templateUrl: './app.component.html',
	styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
	constructor(public currentUserService: CurrentUserService) {
		if (location.hostname.includes('localhost')) {
			(window as any).environment = {
				apiPath: 'http://localhost:8001/api',
			};
		}
	}
	ngOnInit(): void {
		this.currentUserService.switchLanguage(this.currentUserService.getCurrentLanguage() || '');
	}
}
