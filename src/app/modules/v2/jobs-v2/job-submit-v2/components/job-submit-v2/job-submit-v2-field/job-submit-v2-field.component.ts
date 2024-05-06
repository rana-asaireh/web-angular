import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { JobSubmitField } from '@shared/models/job-submit.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';

@Component({
	selector: 'hyr-job-submit-v2-field',
	templateUrl: './job-submit-v2-field.component.html',
	styleUrls: ['./job-submit-v2-field.component.scss'],
})
export class JobSubmitV2FieldComponent implements OnInit {
	@Input() form!: FormGroup;
	@Input() schema!: JobSubmitField;
	@Input() jobSubmitV2Utils!: {
		loadDropdownListOptions: ({
			apiKey,
			params,
			input,
		}: {
			apiKey: string;
			params?: { [key: string]: string };
			input: JobSubmitField;
		}) => Observable<any>;
	};
	currentUserLang!: string;
	constructor(private currentUserService: CurrentUserService) {
		this.currentUserLang = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	ngOnInit(): void {
		this.AddOptionsToDropdownList();
	}

	AddOptionsToDropdownList(): void {
		if (this.schema?.type === INPUT_BUILDER_TYPES.DROPDOWN_LIST && this.schema.dropdownListApiKey && this.schema) {
			this.jobSubmitV2Utils
				.loadDropdownListOptions({
					apiKey: this.schema.dropdownListApiKey.apikey,
					params: this.schema.dropdownListApiKey.params,
					input: this.schema,
				})
				.subscribe(data => {
					this.schema.options = data;
					this.schema = { ...this.schema };
				});
		}
	}
}
