import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { AgencyService } from '../services/agency.service';
import { Agency } from '@shared/models/agency.model';

@Component({
	selector: 'hyr-share-to-agency-modal',
	templateUrl: './share-to-agency-modal.component.html',
	styleUrls: ['./share-to-agency-modal.component.scss'],
})
export class ShareToAgencyModalComponent implements OnInit {
	constructor(
		private inputsGenerator: InputsGeneratorService,
		public activeModal: NgbActiveModal,
		private agencyService: AgencyService,
	) {}

	@Input() isMultiple = true;
	formGroup!: FormGroup;
	agencies: InputBase<string> = new Dropdown({
		key: 'agencies',
		label: 'agency.agencies',
		config: {
			hideTopLabel: false,
			isSearchable: true,
			multiple: this.isMultiple,
		},
		validation: { required: true },
	});

	ngOnInit(): void {
		this.formGroup = this.inputsGenerator.generateFormGroup([this.agencies]);

		this.getAgenciesList();
	}

	getAgenciesList($event: any = ''): void {
		let searchKey = '';
		if ($event) {
			searchKey = `term=${$event?.data?.term}`;
		}
		this.agencyService.getAgenciesList(1, searchKey).subscribe((data: any) => {
			this.agencies.options = data.docs.map((agency: Agency, index: number) => {
				return {
					id: index,
					key: agency._id,
					value: agency.full_name,
				};
			});
		});
	}
}
