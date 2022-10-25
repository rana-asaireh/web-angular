import { Component, Input, OnInit } from '@angular/core';
import { InfoSectionCard } from '@shared/models/info-section-card.model';

@Component({
	selector: 'hyr-info-section-card',
	templateUrl: './info-section-card.component.html',
	styleUrls: ['./info-section-card.component.scss'],
})
export class InfoSectionCardComponent implements OnInit {
	@Input() infoCardSchema: InfoSectionCard = {
		label: '',
		value: 0,
		valueColor: 'text-dark',
		bgColor: 'bg-primary-100',
		labelColor: 'text-color',
	};

	constructor() {}

	ngOnInit(): void {
		this.infoCardSchema = {
			valueColor: 'text-dark',
			bgColor: 'bg-primary-100',
			labelColor: 'text-color',
			...this.infoCardSchema,
		};
	}
}
