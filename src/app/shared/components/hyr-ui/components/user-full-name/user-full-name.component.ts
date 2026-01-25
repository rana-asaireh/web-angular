import { Component, Input, OnChanges } from '@angular/core';
import { Admin } from '@shared/models/admin.model';

@Component({
	selector: 'hyr-user-full-name',
	templateUrl: './user-full-name.component.html',
	styleUrls: ['./user-full-name.component.scss'],
})
export class UserFullNameComponent implements OnChanges {
	@Input() user: Admin | any;
	@Input() delegatee: Admin | any;
	@Input() withTruncate = false;
	actor?: Admin;

	ngOnChanges(): void {
		this.actor = this.delegatee || this.user;
	}
}
