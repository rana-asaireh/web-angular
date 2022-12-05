import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-dashboard-modal',
	templateUrl: './dashboard-modal.component.html',
	styleUrls: ['./dashboard-modal.component.scss'],
})
export class DashboardModalComponent implements OnInit {
	@Input() title = '';
	@Input() columns = [];
	@Input() rows: any[] = [];

	formGroup = new FormGroup({});
	searchInput: DynamicInput = {
		key: 'search',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		label: 'search',
		config: {
			hideTopLabel: true,
		},
	};
	constructor(public modal: NgbActiveModal) {}

	ngOnInit(): void {}
}
