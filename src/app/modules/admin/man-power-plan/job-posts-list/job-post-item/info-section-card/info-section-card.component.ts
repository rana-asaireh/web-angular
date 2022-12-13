import { Component, Input, OnInit } from '@angular/core';
import { InfoSectionCard } from '@shared/models/info-section-card.model';

@Component({
	selector: 'hyr-info-section-card',
	templateUrl: './info-section-card.component.html',
	styleUrls: ['./info-section-card.component.scss'],
})
export class InfoSectionCardComponent implements OnInit {
	@Input() cardInfoSchema: InfoSectionCard = {
		label: '',
		value: 0,
		valueColor: 'text-dark',
		bgColor: 'bg-primary-100',
		labelColor: 'text-color',
		alignItems: 'align-items-center',
	};

	constructor() {}

	ngOnInit(): void {
		this.cardInfoSchema = {
			valueColor: 'text-dark',
			bgColor: 'bg-primary-100',
			labelColor: 'text-color',
			alignItems: 'align-items-center',
			...this.cardInfoSchema,
		};
	}
}
