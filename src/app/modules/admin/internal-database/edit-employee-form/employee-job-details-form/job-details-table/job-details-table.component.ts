import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
	selector: 'hyr-job-details-table',
	templateUrl: './job-details-table.component.html',
	styleUrls: ['./job-details-table.component.scss'],
})
export class JobDetailsTableComponent implements OnInit {
	@Input() jobDetailsItems: any[] = [];
	@Input() isEditMode = false;
	@Output() edit = new EventEmitter<any>();
	@Output() delete = new EventEmitter<any>();

	constructor() {}

	ngOnInit(): void {}
}
