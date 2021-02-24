import { Component, Input, OnChanges } from '@angular/core';

@Component({
	selector: 'hyr-work-experience',
	templateUrl: './work-experience.component.html',
	styleUrls: ['./work-experience.component.scss'],
})
export class WorkExperienceComponent implements OnChanges {
	@Input() fields: any;

	constructor() {}
	ngOnChanges(): void {}
}
