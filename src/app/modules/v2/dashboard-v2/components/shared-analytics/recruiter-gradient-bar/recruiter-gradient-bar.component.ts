import { Component, Input, OnInit } from '@angular/core';
import { NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-recruiter-gradient-bar',
	templateUrl: './recruiter-gradient-bar.component.html',
	styleUrls: ['./recruiter-gradient-bar.component.scss'],
})
export class RecruiterGradientBarComponent implements OnInit {
	@Input() data: any;
	currentUserLanguage = '';
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;
	constructor(private currentUserService: CurrentUserService) {}
	ngOnInit(): void {
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}
}
