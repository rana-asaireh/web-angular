import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-input-builder-modal',
	templateUrl: './input-builder-modal.component.html',
	styleUrls: ['./input-builder-modal.component.scss'],
})
export class InputBuilderModalComponent implements OnInit {
	@Input() inputData: DynamicInput | undefined;

	constructor(public activeModal: NgbActiveModal) {}

	ngOnInit(): void {}
}
