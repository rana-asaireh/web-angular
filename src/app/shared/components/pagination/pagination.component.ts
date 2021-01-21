import { Component, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { EventEmitter } from '@angular/core';
import { PAGINATION_INITIALS } from '../../constants';

@Component({
	selector: 'hyr-pagination',
	templateUrl: './pagination.component.html',
	styleUrls: ['./pagination.component.scss'],
})
export class PaginationComponent implements OnChanges {
	@Input() page = PAGINATION_INITIALS.page;
	@Input() pageSize = PAGINATION_INITIALS.pageSize;
	@Input() collectionSize = PAGINATION_INITIALS.collectionSize;
	@Input() maxSize = PAGINATION_INITIALS.collectionSize;

	@Output() valueChange = new EventEmitter();

	ngOnChanges(changes: SimpleChanges): void {}

	pageChange(event: any): void {
		if (this.page !== event) {
			this.page = event;
			this.valueChange.emit(this.page + '');
		}
	}
}
