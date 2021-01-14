import { Component, Input, OnInit, Output } from '@angular/core';
import { EventEmitter } from '@angular/core';

@Component({
	selector: 'hyr-pagination',
	templateUrl: './pagination.component.html',
	styleUrls: ['./pagination.component.scss'],
})
export class PaginationComponent implements OnInit {
	@Input() page = 1;
	@Input() pageSize = 1;
	@Input() collectionSize = 1;
	@Output() valueChange = new EventEmitter();

	constructor() {}

	ngOnInit(): void {}
	pageChange(event: any): void {
		this.page = event;
		this.valueChange.emit(this.page + '');
	}
}
