import { scrollTo } from '@shared/utilities/scroll-to';
import { Component, Input, OnChanges, Output } from '@angular/core';
import { EventEmitter } from '@angular/core';
import { getPaginationInitials } from '@shared/constants/general';
import { PaginateService } from './paginate.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';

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

	constructor(
		private paginateService: PaginateService,
		private route: ActivatedRoute,
		private router: Router,
		private location: Location,
	) {}

	ngOnChanges(): void {}

	pageChange(event: any): void {
		scrollTo();
		if (this.page !== event) {
			this.page = event;
			this.addingPageToUrlParams(event);
			this.valueChange.emit(this.page);
		}
	}

	addingPageToUrlParams(pageNum: number): void {
		this.route.params.subscribe((params: any) => {
			const page = params?.page;
			if (page) {
				const newUrl = this.router.url.replace(page, pageNum.toString());
				this.location.go(newUrl);
			} else {
				const url = this.router.url.split('?')[0];
				const queryParams = this.router.url.split('?')[1];
				if (queryParams) {
					this.location.go(url + '/' + (pageNum || '1'));
				} else {
					this.location.go(this.router.url + '/' + (pageNum || '1'));
				}
			}
		});
		this.paginateService.setSelectedPage(pageNum);
	}
}
