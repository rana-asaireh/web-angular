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
	@Input() jobPostId: string | undefined;
	formGroup!: FormGroup;
	agencies: InputBase<string> | null = null;

	ngOnInit(): void {
		this.agencies = new Dropdown({
			key: 'agencies',
			label: 'agency.agencies',
			config: {
				hideTopLabel: false,
				isSearchable: true,
				multiple: this.isMultiple,
			},
			validation: { required: true },
		});
		this.formGroup = this.inputsGenerator.generateFormGroup([this.agencies]);
		this.getAgenciesList();
	}

	getAgenciesList($event: any = ''): void {
		const params: any = { page: 1 };
		if ($event) {
			params.term = $event?.data?.term;
		}
		if (this.jobPostId) {
			params.job_post = this.jobPostId;
		}
		this.agencyService.getAgenciesList(params).subscribe((data: any) => {
			if (this.agencies) {
				this.agencies.options = data.docs.map((agency: Agency, index: number) => {
					return {
						id: index,
						key: agency._id,
						value: agency.name,
					};
				});
			}
		});
	}
}
