import { scrollTo } from '@shared/utilities/scroll-to';
import { Component, Input, OnChanges, OnDestroy, Output } from '@angular/core';
import { EventEmitter } from '@angular/core';
import { getPaginationInitials } from '@shared/constants/general';
import { PaginationService } from './pagination.service';

@Component({
	selector: 'hyr-pagination',
	templateUrl: './pagination.component.html',
	styleUrls: ['./pagination.component.scss'],
})
export class PaginationComponent implements OnChanges, OnDestroy {
	@Input() page = getPaginationInitials().page;
	@Input() pageSize = getPaginationInitials().pageSize;
	@Input() collectionSize = getPaginationInitials().collectionSize;
	@Input() maxSize = getPaginationInitials().collectionSize;
	@Input() size!: 'lg' | 'sm';

	@Output() valueChange = new EventEmitter();

	constructor(private paginationService: PaginationService) {}

	ngOnChanges(): void {}

	pageChange(event: any): void {
		scrollTo();
		console.log(event);
		if (this.page !== event) {
			this.page = event;
			this.valueChange.emit(this.page);
		}
	}

	ngOnDestroy(): void {
		this.paginationService.pagination = getPaginationInitials();
	}
}
