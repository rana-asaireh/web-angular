import { Component, Input, OnChanges } from '@angular/core';

@Component({
	selector: 'hyr-professional-information',
	templateUrl: './professional-information.component.html',
	styleUrls: ['./professional-information.component.scss'],
})
export class ProfessionalInformationComponent implements OnChanges {
	@Input() fields: any;

	constructor() {}

	ngOnChanges(): void {
		if (this.fields && this.fields?.tags) {
			this.fields = this.fields;
			console.log(this.fields);
		}
	}
}
