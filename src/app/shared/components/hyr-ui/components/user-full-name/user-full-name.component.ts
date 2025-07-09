import { Component, Input } from '@angular/core';
import { Admin } from '@shared/models/admin.model';

@Component({
	selector: 'hyr-user-full-name',
	templateUrl: './user-full-name.component.html',
	styleUrls: ['./user-full-name.component.scss'],
})
export class UserFullNameComponent {
	@Input() user: Admin | any;
	@Input() onBehalf: Admin | any;

	constructor() {}
}
