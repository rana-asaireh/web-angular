import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { AgencyService } from '../services/agency.service';

@Component({
	selector: 'hyr-agency-candidates-filter',
	templateUrl: './agency-candidates-filter.component.html',
	styleUrls: ['./agency-candidates-filter.component.scss'],
})
export class AgencyCandidatesFilterComponent implements OnInit {
	@Output() queryChanges = new EventEmitter();
	@Output() resetFilter = new EventEmitter();
	formGroup = new FormGroup({});
	dateFrom: DynamicInput = {
		key: 'date_from',
		type: INPUT_BUILDER_TYPES.DATE,
		label: 'date_from',
		config: {
			translationsPrefix: 'talent_acquisition',
		},
	};
	dateTo: DynamicInput = {
		key: 'date_to',
		type: INPUT_BUILDER_TYPES.DATE,
		label: 'date_to',
		placeholder: 'date_to',
		config: {
			translationsPrefix: 'talent_acquisition',
		},
	};
	agencyNames: DynamicInput | undefined;
	constructor(private agencyService: AgencyService) {}

	ngOnInit(): void {
		this.agencyNameList();
	}

	agencyNameList(event?: { data: { term: string; items: [string] } }): void {
		this.agencyService
			.getAgenciesList({ term: event?.data?.term || '' })
			.subscribe((data: { docs: { _id: string; full_name: string }[] }) => {
				console.log(data);
				this.initAgencyNames(data);
			});
	}

	initAgencyNames(data: { docs: { _id: string; full_name: string }[] }): void {
		if (data.docs.length) {
			this.agencyNames = {
				key: 'name',
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				label: 'talent_acquisition.agency',
				options: data.docs.map((option: { _id: string; full_name: string }) => {
					return {
						_id: option._id,
						option: option.full_name,
					};
				}),
			};
		}
	}

	resetForm(): void {
		this.formGroup.reset();
		this.formGroup.patchValue({ status: 'Pending' });
		this.resetFilter.emit();
	}

	changeQuery(event: any): void {
		this.queryChanges.emit(event);
	}
}
