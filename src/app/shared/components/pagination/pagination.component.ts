import { Component, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { EventEmitter } from '@angular/core';

@Component({
	selector: 'hyr-pagination',
	templateUrl: './pagination.component.html',
	styleUrls: ['./pagination.component.scss'],
})
export class PaginationComponent implements OnChanges {
	@Input() page = 1;
	@Input() pageSize = 1;
	@Input() collectionSize = 1;

	@Output() valueChange = new EventEmitter();

	ngOnChanges(changes: SimpleChanges): void {}

	pageChange(event: any): void {
		if (this.page !== event) {
			this.page = event;
			this.valueChange.emit(this.page + '');
		}
	}
}
