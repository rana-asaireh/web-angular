import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-work-experience-item',
	templateUrl: './work-experience-item.component.html',
	styleUrls: ['./work-experience-item.component.scss'],
})
export class WorkExperienceItemComponent implements OnInit {
	@Input() field: any;

	constructor(public translateService: TranslateService) {}

	ngOnInit(): void {}
}
