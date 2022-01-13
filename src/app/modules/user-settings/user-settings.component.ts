import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-user-settings',
	templateUrl: './user-settings.component.html',
	styleUrls: ['./user-settings.component.scss'],
})
export class UserSettingsComponent implements OnInit {
	constructor(public router: Router) {}

	ngOnInit(): void {}
}
