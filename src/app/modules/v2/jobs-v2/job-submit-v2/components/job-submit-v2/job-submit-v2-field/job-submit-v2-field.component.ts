import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { JobSubmitField } from '@shared/models/job-submit.model';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@shared/models/paginated.model';
import { ElasticResponse } from '@shared/models/elastic.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-job-submit-v2-field',
	templateUrl: './job-submit-v2-field.component.html',
	styleUrls: ['./job-submit-v2-field.component.scss'],
})
export class JobSubmitV2FieldComponent implements OnInit {
	@Input() form!: FormGroup;
	@Input() schema?: JobSubmitField;
	@Input() jobSubmitV2Utils!: {
		loadDropdownValues: ({
			apiKey,
			input,
		}: {
			apiKey: string;
			input: JobSubmitField;
		}) => Observable<(PaginatedResponse & { docs: unknown[] }) | ElasticResponse>;
	};
	currentUserLang!: string;
	constructor(private currentUserService: CurrentUserService) {
		this.currentUserLang = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	ngOnInit(): void {
		if (this.schema?.type === INPUT_BUILDER_TYPES.DROPDOWN_LIST && this.schema.dropdownListApiKey && this.schema) {
			console.log(this.schema.key);
			this.jobSubmitV2Utils
				.loadDropdownValues({ apiKey: this.schema.dropdownListApiKey, input: this.schema })
				.subscribe(data => {
					console.log('mz');
					if ('docs' in data && data?.docs?.length && this.schema) {
						this.schema.options = data.docs.map((docItem: any, index: number) => {
							return {
								_id: `${index}`,
								option:
									docItem?.tranlsations?.[this.currentUserLang]?.name ||
									docItem?.title ||
									docItem?.name,
							};
						});
						this.schema = { ...this.schema };
					}
				});
		}
	}
}
