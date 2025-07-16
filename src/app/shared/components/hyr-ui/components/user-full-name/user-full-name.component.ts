import { Component, Input, OnInit } from '@angular/core';
import { Admin } from '@shared/models/admin.model';

@Component({
	selector: 'hyr-user-full-name',
	templateUrl: './user-full-name.component.html',
	styleUrls: ['./user-full-name.component.scss'],
})
export class UserFullNameComponent implements OnInit {
	@Input() user: Admin | any;
	@Input() delegatee: Admin | any;
	actor?: Admin;

	constructor() {}

	ngOnInit(): void {
		if (this.delegatee) {
			this.actor = this.delegatee;
		}
	}
}
