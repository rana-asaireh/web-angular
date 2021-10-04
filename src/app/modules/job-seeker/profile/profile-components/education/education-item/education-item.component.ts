import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { EducationInformation } from '@shared/models/profile.model';

@Component({
	selector: 'hyr-education-item',
	templateUrl: './education-item.component.html',
	styleUrls: ['./education-item.component.scss'],
})
export class EducationItemComponent implements OnInit {
	@Input() field: EducationInformation | undefined;

	constructor(public translateService: TranslateService) {}

	ngOnInit(): void {}
}
