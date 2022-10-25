import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { ListService } from 'src/app/modules/admin/dropdown-values/list/list.service';
import { apiPaths } from '@shared/api-paths';
import { Item } from '@shared/models/dropdown-values.model';

@Component({
	selector: 'hyr-registration-multi-field-option',
	templateUrl: './registration-multi-field-option.component.html',
	styleUrls: ['./registration-multi-field-option.component.scss'],
})
export class RegistrationMultiFieldOptionComponent implements OnInit {
	@Input() field!: DynamicInput;
	@Output() cancelOption = new EventEmitter();
	@Output() selectOption = new EventEmitter<Option>();
	@Output() dropDownChanged = new EventEmitter();
	selectedField!: Option;
	selectedOption!: Option;

	constructor(private listService: ListService) {}

	ngOnInit(): void {
		this.listService.getList(apiPaths.admin.dropdownValues.skills, {}, 'job_seeker').subscribe(data => {
			if (this.field?.children?.[0]?.options) {
				console.log(data.docs);
				data.docs.forEach((option: Item) => {
					this.field?.children?.[0]?.options?.push({
						with_comment: false,
						_id: option._id,
						option: option.job_seeker,
					});
				});
				this.selectedField = this.field.children?.[0].options?.[0];
			}
		});

		if (this.field?.children?.[1]?.options) {
			this.selectedOption = this.field.children?.[1].options?.[0];
		}
	}

	setSelectedOption(option: Option): void {
		this.selectedOption = option;
		this.selectOption.emit(option);
	}
	setSelectedField(option: Option, event: any): void {
		this.selectedField = option;
		this.dropDownChanged.emit(event);
	}
}
