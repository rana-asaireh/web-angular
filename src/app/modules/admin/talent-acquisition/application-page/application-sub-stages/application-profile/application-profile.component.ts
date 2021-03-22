import { Component, Input, OnInit } from '@angular/core';
import { Profile } from '@shared/models/profile.model';

@Component({
	selector: 'hyr-application-profile',
	templateUrl: './application-profile.component.html',
	styleUrls: ['./application-profile.component.scss'],
})
export class ApplicationProfileComponent implements OnInit {
	@Input() fields: Profile | undefined;

	constructor() {}

	ngOnInit(): void {}
}
