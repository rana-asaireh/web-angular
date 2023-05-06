import { Component, Input, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-box-info',
	templateUrl: './boxes-info.component.html',
	styleUrls: ['./boxes-info.component.scss'],
})
export class BoxesInfoComponent implements OnInit {
	@Input() list: any[] | undefined = [];
	currentUserLanguage = '';

	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}
}
