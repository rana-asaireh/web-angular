import { Component, Input, OnInit } from '@angular/core';
import { NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';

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
	isNumber = false;
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;

	constructor() {}

	ngOnInit(): void {
		this.itemExists = this.item !== '' && this.item !== null && this.item !== undefined;
		this.isNumber = !isNaN(Number(this.item));
	}
}
