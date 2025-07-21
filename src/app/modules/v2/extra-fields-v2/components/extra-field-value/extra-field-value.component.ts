import { Component, Input, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ExtraFieldValue } from '@shared/models/extra-field.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-extra-field-value',
	templateUrl: './extra-field-value.component.html',
	styleUrls: ['./extra-field-value.component.scss'],
})
export class ExtraFieldValueComponent implements OnInit {
	@Input() extraFieldValue!: ExtraFieldValue;
	@Input() classes?: string;
	currentUserToken = '';
	INPUT_BUILDER_TYPES = INPUT_BUILDER_TYPES;
	apiPaths = apiPaths;

	constructor(private currentUserService: CurrentUserService) {}
	ngOnInit(): void {
		this.currentUserToken = this.currentUserService?.getUserData()?.token;
	}
}
