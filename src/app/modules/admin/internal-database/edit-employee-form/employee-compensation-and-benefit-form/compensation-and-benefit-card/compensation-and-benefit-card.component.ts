import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CompensationAndBenefitItem } from '@shared/models/internal-database.model';

@Component({
	selector: 'hyr-compensation-and-benefit-card',
	templateUrl: './compensation-and-benefit-card.component.html',
	styleUrls: ['./compensation-and-benefit-card.component.scss'],
})
export class CompensationAndBenefitCardComponent implements OnInit {
	@Input() compensationAndBenefitItem!: CompensationAndBenefitItem;
	@Input() isEditMode = false;
	@Output() edit = new EventEmitter<any>();
	@Output() delete = new EventEmitter<any>();

	constructor() {}

	ngOnInit(): void {}
}
