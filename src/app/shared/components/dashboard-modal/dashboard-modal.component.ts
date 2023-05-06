import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { getPaginationInitials } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DashboardTableColumn } from '@shared/models/dashboard-data.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-dashboard-modal',
	templateUrl: './dashboard-modal.component.html',
	styleUrls: ['./dashboard-modal.component.scss'],
})
export class DashboardModalComponent implements OnInit {
	@Input() title = '';
	@Input() searchLabel = '';
	@Input() columns: DashboardTableColumn[] = [];
	// the rows are type of DashboardTableRow, used any to prevent compilation error
	@Input() rows: any[] = [];
	@Input() pagination = getPaginationInitials();
	@Input() loading = true;
	@Output() pageChanged: EventEmitter<[number, string]> = new EventEmitter();
	@Output() searchChanged: EventEmitter<string> = new EventEmitter();
	formGroup = new FormGroup({});
	searchInput!: DynamicInput;

	constructor(public modal: NgbActiveModal) {}

	ngOnInit(): void {
		this.searchInput = {
			key: 'search',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			label: this.searchLabel,
			config: {
				hideTopLabel: true,
				classes: 'form-control-sm fs-14',
			},
		};
	}

	changePage($event: number): void {
		this.pageChanged.emit([$event, this.formGroup.value.search]);
	}
}
