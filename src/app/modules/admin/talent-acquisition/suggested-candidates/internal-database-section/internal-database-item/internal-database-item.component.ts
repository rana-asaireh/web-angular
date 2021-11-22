import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-internal-database-item',
	templateUrl: './internal-database-item.component.html',
	styleUrls: ['./internal-database-item.component.scss'],
})
export class InternalDatabaseItemComponent implements OnInit {
	@Input() item: any;
	@Input() isDate = false;
	@Input() isYesNo = false;
	itemExists = false;

	constructor() {}

	ngOnInit(): void {
		this.itemExists = this.item !== '' && this.item !== null && this.item !== undefined;
	}
}
