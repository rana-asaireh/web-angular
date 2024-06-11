import { scrollTo } from '@shared/utilities/scroll-to';
import { Component, Input, OnChanges, OnDestroy, Output } from '@angular/core';
import { EventEmitter } from '@angular/core';
import { BREAK_POINTS, getPaginationInitials } from '@shared/constants/general';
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
	@Input() size!: 'lg' | 'sm';
	@Input() isWithScrollTo = true;
	@Input() isSticky = false;
	@Input() classes = '';
	@Output() valueChange = new EventEmitter();
	window = window;
	BREAK_POINTS = BREAK_POINTS;
	document = document;
	DEFAULT_MAX_SIZE = 5;
	constructor(private paginationService: PaginationService) {}

	ngOnChanges(): void {}

	pageChange(event: any): void {
		if (this.isWithScrollTo) {
			scrollTo();
		}
		if (this.page !== event) {
			this.page = event;
			this.valueChange.emit(this.page);
		}
	}

	ngOnDestroy(): void {
		this.paginationService.pagination = getPaginationInitials();
	}
}
