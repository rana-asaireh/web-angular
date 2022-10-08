import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { AgencyService } from '../services/agency.service';
import { Agency } from '@shared/models/agency.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-share-to-agency-modal',
	templateUrl: './share-to-agency-modal.component.html',
	styleUrls: ['./share-to-agency-modal.component.scss'],
})
export class ShareToAgencyModalComponent implements OnInit {
	modalSchema: ModalWrapper = {
		title: 'agency.share_with_agency',
		submitLabel: 'others.add',
		type: 'submit',
		submitDisabled: false,
	};

	constructor(
		private inputsGenerator: InputsGeneratorService,
		public activeModal: NgbActiveModal,
		private agencyService: AgencyService,
	) {}

	@Input() isMultiple = true;
	@Input() jobPostId: string | undefined;
	formGroup!: FormGroup;
	agencies: InputBase<string> | null = null;
	term = '';
	page = 1;
	lastPage = 1;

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
		this.dropDownSearch();
	}

	dropDownSearch($event: any = ''): void {
		this.term = $event?.data?.term || '';
		this.page = 1;
		this.getAgenciesList();
	}

	dropdownScrolledToEnd(): void {
		if (this.page >= this.lastPage) {
			return;
		}
		this.page++;
		this.getAgenciesList(true);
	}

	getAgenciesList(nextPage = false): void {
		const params: any = { page: this.page };
		if (this.term) {
			params.term = this.term;
		}
		if (this.jobPostId) {
			params.job_post = this.jobPostId;
		}
		this.agencyService.getAgenciesList(params).subscribe((data: any) => {
			if (this.agencies) {
				const currentOptions = nextPage ? this.agencies.options || [] : [];
				currentOptions.push(
					...data.docs.map((agency: Agency, index: number) => {
						return {
							id: index,
							key: agency._id,
							value: agency.name,
						};
					}),
				);
				this.agencies.options = currentOptions;
				this.lastPage = data.totalPages;
			}
		});
	}
}
