import { scrollTo } from '@shared/utilities/scroll-to';
import { Component, Input, OnChanges, Output } from '@angular/core';
import { EventEmitter } from '@angular/core';
import { getPaginationInitials } from '@shared/constants/general';

@Component({
	selector: 'hyr-pagination',
	templateUrl: './pagination.component.html',
	styleUrls: ['./pagination.component.scss'],
})
export class PaginationComponent implements OnChanges {
	@Input() page = getPaginationInitials().page;
	@Input() pageSize = getPaginationInitials().pageSize;
	@Input() collectionSize = getPaginationInitials().collectionSize;
	@Input() maxSize = getPaginationInitials().collectionSize;
	@Input() size!: 'lg' | 'sm';

	@Output() valueChange = new EventEmitter();

	ngOnChanges(): void {}

	pageChange(event: any): void {
		scrollTo();
		if (this.page !== event) {
			this.page = event;
			this.valueChange.emit(this.page);
		}
	}
}
