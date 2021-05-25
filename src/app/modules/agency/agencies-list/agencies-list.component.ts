import { Component, OnInit } from '@angular/core';
import { FilterAccordionSection } from '@shared/models/filterAccordionSection.model';
import { combineLatest, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { DROPDOWN_VALUES_SECTION_TYPES, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { TranslateService } from '@ngx-translate/core';
import { CountriesAndCitiesService } from '../../admin/dropdown-values/countries-and-cities/countries-and-cities.service';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { AddAgencyModalComponent } from '../add-agency-modal/add-agency-modal.component';
import { AgencyService } from '../agency.service';
import { AgencyModel } from '@shared/models/agency.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ToastService } from '@shared/services/toast/toast.service';

@Component({
	selector: 'hyr-agencies-list',
	templateUrl: './agencies-list.component.html',
	styleUrls: ['./agencies-list.component.scss'],
})
export class AgenciesListComponent implements OnInit {
	agenciesList!: AgencyModel;
	filterSections: FilterAccordionSection[] = [];
	addAgencyModalReference: NgbModalRef | null = null;

	constructor(
		private translateService: TranslateService,
		private countriesAndCitiesService: CountriesAndCitiesService,
		public modalService: NgbModal,
		private agencyService: AgencyService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.loadFiltersData();
		this.getAgenciesList();
	}

	loadFiltersData(): void {
		combineLatest([this.getCountriesList().pipe(catchError(error => of(error)))]).subscribe(([countriesList]) => {
			this.filterSections = [
				{
					type: 'accordion',
					key: 'country',
					title: this.translateService.instant('agency.country'),
					children: this.getSectionChildren(countriesList),
				},
				{
					type: 'custom',
					key: 'personalInformation',
					title: this.translateService.instant('agency.personal_information'),
					children: [
						new TextBox({
							key: 'firstName',
							label: 'agency.first_name',
							value: '',
							config: {
								classes: 'w-100',
							},
							placeholder: 'agency.enter_first_name',
						}),
						new PhoneInput({
							key: 'mobileNumber',
							label: 'agency.mobile_number',
							value: '',
							config: {
								classes: 'w-100',
							},
							placeholder: 'agency.enter_mobile_number',
						}),
						new TextBox({
							key: 'email',
							label: 'agency.email',
							value: '',
							type: 'email',
							config: {
								classes: 'w-100',
							},
							placeholder: 'agency.enter_email',
						}),
					],
				},
			];
		});
	}

	getSectionChildren(list: any): any {
		return list.docs.map((item: any) => {
			return {
				id: item._id,
				name: item.job_post,
			};
		});
	}

	getCountriesList(query: string = ''): any {
		return this.countriesAndCitiesService.getCountriesList(
			{ name: query },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}

	getAgenciesList(): void {
		this.agencyService.getAgenciesList().subscribe((data: any) => {
			console.log(data);
			this.agenciesList = data;
		});
	}

	showAddNewAgencyModal($event: string = ''): void {
		this.addAgencyModalReference = this.modalService.open(AddAgencyModalComponent, {
			size: 'lg',
			centered: true,
		});

		this.addAgencyModalReference.componentInstance.agencyId = $event;

		this.addAgencyModalReference.result.then(
			(value: any) => {
				console.log(value);
				console.log('success');

				this.agencyService.addNewAgency(value).subscribe(() => {
					this.toastService.show(this.translateService.instant('agency.agency_added_successfully'), {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
					this.getAgenciesList();
				});
			},
			() => {},
		);
	}

	deleteAgency($event: any): void {
		console.log($event);
		const modal = this.modalService.open(ModalComponent, { centered: true });

		modal.componentInstance.body = this.translateService.instant('agency.are_you_sure_want_to_remove_this_agency');

		modal.result
			.then(result => {
				if (result) {
					this.agencyService.deleteAgency($event).subscribe(() => {
						this.toastService.show(this.translateService.instant('agency.agency_removed_successfully'), {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
						this.getAgenciesList();
					});
				}
			})
			.catch(() => {})
			.finally();
	}
}
